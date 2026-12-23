/**
 * @license  CC-BY-SA (c) 2024 Flavien Breuvart
 */


//Liste de regex pour chaque expression
const rgexp_Commentaire = new RegExp("^#.*$");
const rgexp_Infinity = new RegExp("^Infinity$");
const rgexp_NaN = new RegExp("^NaN$");
const rgexp_INT = new RegExp("^-?[0-9_]$");
const rgexp_NUM = new RegExp("^-?[0-9]*\.[0-9]*(e-?[0-9]+)?$");
const rgexp_VAR = new RegExp("^[a-z][A-za-z-_0-9]*$");
const rgexp_LABEL = new RegExp("^[a-zA-Z_][A-za-z-_0-9]*$");
const rgexp_STRING = new RegExp("^\"[^\"]*\"$");
const rgexp_TRUE = new RegExp("^[Tt]rue$");
const rgexp_FALSE = new RegExp("^[Ff]alse$");

//Convertis une chaine de caractere en boolean
function parseBool(v){
    if (rgexp_TRUE.test(v)) return true;
    else if (rgexp_FALSE.test(v)) return false;
    else throw "argument error";
}

//Objet contenant les regex pour chaque instruction du langage
const Instructions = {
 AddiNb: new RegExp("^A[a-z]*N[a-z]*$"),
 Assert: new RegExp("^Assert[a-z]*$"),
 BoToNb: new RegExp("^B[a-z]*T[a-z]*N[a-z]*$"),
 BoToSt: new RegExp("^B[a-z]*T[a-z]*S[a-z]*$"),
 CsteBo: new RegExp("^C[a-z]*B[a-z]*$"),
 ConJmp: new RegExp("^C[a-z]*J[a-z]*$"),
 CsteNb: new RegExp("^((Cst[a-z]*)|(Const[a-z]*)|(C[a-z]*N[a-z]*))$"),
 CsteSt: new RegExp("^C[a-z]*S[a-z]*$"),
 CsteUn: new RegExp("^C[a-z]*U[a-z]*$"),
 CALL: new RegExp("^Call[a-z]*$"),
 CASE: new RegExp("^Case[a-z]*$"),
 CATCH: new RegExp("^Catch[a-z]*$"),
 CONCAT: new RegExp("^Conc[a-z]*$"),
 CONT: new RegExp("^Cont[a-z]*$"),
 COPY: new RegExp("^Copy[a-z]*$"),
 LOCAL: new RegExp("^Local[a-z]*$"),
 GLOBAL: new RegExp("^Global[a-z]*$"),
 DecArg: new RegExp("^D[a-z]*A[a-z]*$"),
 DiviNB: new RegExp("^D[a-z]*N[a-z]*$"),
 DecVar: new RegExp("^D[a-z]*V[a-z]*$"),
 DROP: new RegExp("^Drop[a-z]*$"),
 EQUAL: new RegExp("^Equal[a-z]*$"),
 ERROR: new RegExp("^Error[a-z]*$"),
 FINAL: new RegExp("^Final[a-z]*$"),
 FrmPrt: new RegExp("^F[a-z]*P[a-z]*$"),
 GrEqSt: new RegExp("^G[a-z]*E[a-z]*S[a-z]*$"),
 GrEqNb: new RegExp("^G[a-z]*E[a-z]*N[a-z]*$"),
 GetPrt: new RegExp("^G[a-z]*P[a-z]*$"),
 GrStNb: new RegExp("^G[a-z]*S[a-z]*N[a-z]*$"),
 GrStSt: new RegExp("^G[a-z]*S[a-z]*S[a-z]*$"),
 GetVar: new RegExp("^G[a-z]*V[a-z]*$"),
 GetVaS: new RegExp("^G[a-z]*V[a-z]*S[a-z]*$"),
 HALT: new RegExp("^Halt[a-z]*$"),
// IsEmpt: new RegExp("^I[a-z]*E[a-z]*$"),
 JUMP: new RegExp("^Jump[a-z]*$"),
 LoEqNb: new RegExp("^L[a-z]*E[a-z]*N[a-z]*$"),
 LoEqSt: new RegExp("^L[a-z]*E[a-z]*S[a-z]*$"),
 LoStNb: new RegExp("^L[a-z]*S[a-z]*N[a-z]*$"),
 LoStSt: new RegExp("^L[a-z]*S[a-z]*S[a-z]*$"),
 LAMBDA: new RegExp("^Lamb[a-z]*$"),
 NewClo: new RegExp("^N[a-z]*C[a-z]*$"),
 MultNb: new RegExp("^M[a-z]*N[a-z]*$"),
 MODULO: new RegExp("^Mod[a-z]*$"),
 NotEql: new RegExp("^N[a-z]*E[a-z]*$"),
 NegaNb: new RegExp("^N[a-z]*N[a-z]*$"),
 NewObj: new RegExp("^N[a-z]*O[a-z]*$"),
 NbToBo: new RegExp("^N[a-z]*T[a-z]*B[a-z]*$"),
 NbToSt: new RegExp("^N[a-z]*T[a-z]*S[a-z]*$"),
 NOT: new RegExp("^Not[a-z]*$"),
 Noop: new RegExp("^Noop[a-z]*$"),
 NULL: new RegExp("^Null[a-z]*$"),
 PRINT: new RegExp("^Print[a-z]*$"),
 LOG: new RegExp("^Log[a-z]*$"),
 RETURN: new RegExp("^Ret[a-z]*$"),
 SetArg: new RegExp("^S[a-z]*A[a-z]*$"),
 StCall: new RegExp("^S[a-z]*C[a-z]*$"),
 SubiNb: new RegExp("^S[a-z]*N[a-z]*$"),
 SetObj: new RegExp("^S[a-z]*O[a-z]*$"),
 GetObj: new RegExp("^G[a-z]*O[a-z]*$"),
 StToNb: new RegExp("^S[a-z]*T[a-z]*N[a-z]*$"),
 SetVar: new RegExp("^S[a-z]*V[a-z]*$"),
 SetVaD: new RegExp("^S[a-z]*V[a-z]*D[a-z]*$"),
 SetVaS: new RegExp("^S[a-z]*V[a-z]*S[a-z]*$"),
 SetIn: new RegExp("^S[a-z]*I[a-z]*$"),
 SWAP: new RegExp("^Swap[a-z]*$"),
 TlCall: new RegExp("^T[a-z]*C[a-z]*$"),
 TypeOf: new RegExp("^T[a-z]*O[a-z]*$"),
 THROW: new RegExp("^Throw[a-z]*")
};
