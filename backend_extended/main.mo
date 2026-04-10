import Cycles "mo:base/ExperimentalCycles";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import Debug "mo:base/Debug";
import Iter "mo:base/Iter";
import Array "mo:base/Array";




actor Main {
  transient let urlMap = OrderedMap.Make<Text>(Text.compare);

  var urlMappings = urlMap.empty<Text>();
  var clickCounts = urlMap.empty<Nat>();
  var counter = 0;

  public func shortenUrl(longUrl : Text) : async Text {
    let shortCode = Nat.toText(counter);
    urlMappings := urlMap.put(urlMappings, shortCode, longUrl);
    clickCounts := urlMap.put(clickCounts, shortCode, 0);
    counter += 1;
    shortCode;
  };

  public func getOriginalUrl(shortCode : Text) : async Text {
    switch (urlMap.get(urlMappings, shortCode)) {
      case (?url) {
        let currentCount = switch (urlMap.get(clickCounts, shortCode)) {
          case (?count) { count };
          case null { 0 };
        };
        clickCounts := urlMap.put(clickCounts, shortCode, currentCount + 1);
        url;
      };
      case null { Debug.trap("Short code not found") };
    };
  };

  public query func getAllMappings() : async [(Text, Text, Nat)] {
    let entries = Iter.toArray(urlMap.entries(urlMappings));
    let result = Array.map<(Text, Text), (Text, Text, Nat)>(
      entries,
      func(entry) {
        let (shortCode, longUrl) = entry;
        let count = switch (urlMap.get(clickCounts, shortCode)) {
          case (?c) { c };
          case null { 0 };
        };
        (shortCode, longUrl, count);
      },
    );
    result;
  };

type __CAFFEINE_STORAGE_RefillInformation = {
    proposed_top_up_amount: ?Nat;
};

type __CAFFEINE_STORAGE_RefillResult = {
    success: ?Bool;
    topped_up_amount: ?Nat;
};

    public shared (msg) func __CAFFEINE_STORAGE_refillCashier(refill_information: ?__CAFFEINE_STORAGE_RefillInformation) : async __CAFFEINE_STORAGE_RefillResult {
    let cashier = Principal.fromText("72ch2-fiaaa-aaaar-qbsvq-cai");
    
    assert (cashier == msg.caller);
    
    let current_balance = Cycles.balance();
    let reserved_cycles : Nat = 400_000_000_000;
    
    let current_free_cycles_count : Nat = Nat.sub(current_balance, reserved_cycles);
    
    let cycles_to_send : Nat = switch (refill_information) {
        case null { current_free_cycles_count };
        case (?info) {
            switch (info.proposed_top_up_amount) {
                case null { current_free_cycles_count };
                case (?proposed) { Nat.min(proposed, current_free_cycles_count) };
            }
        };
    };

    let target_canister = actor(Principal.toText(cashier)) : actor {
        account_top_up_v1 : ({ account : Principal }) -> async ();
    };
    
    let current_principal = Principal.fromActor(Main);
    
    await (with cycles = cycles_to_send) target_canister.account_top_up_v1({ account = current_principal });
    
    return {
        success = ?true;
        topped_up_amount = ?cycles_to_send;
    };
};
};

