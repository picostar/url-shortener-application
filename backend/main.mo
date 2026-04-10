import OrderedMap "mo:base/OrderedMap";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import Debug "mo:base/Debug";
import Iter "mo:base/Iter";
import Array "mo:base/Array";




actor {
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
};

