export const idlFactory = ({ IDL }) => {
  return IDL.Service({
    'getAllMappings' : IDL.Func(
        [],
        [IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text, IDL.Nat))],
        ['query'],
      ),
    'getOriginalUrl' : IDL.Func([IDL.Text], [IDL.Text], []),
    'shortenUrl' : IDL.Func([IDL.Text], [IDL.Text], []),
  });
};
export const init = ({ IDL }) => { return []; };
