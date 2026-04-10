import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export interface _SERVICE {
  'getAllMappings' : ActorMethod<[], Array<[string, string, bigint]>>,
  'getOriginalUrl' : ActorMethod<[string], string>,
  'shortenUrl' : ActorMethod<[string], string>,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
