/**
 * @license  CC-BY-SA (c) 2024 Flavien Breuvart
 */



/*
* program : code source a executer
* cc      : contexte courant
* stack   : pile d'execution
* pc      : compteur du program
* cmpEx   : compteur du nombre total d'instruction executer
*/
var program;

var compteur =1;
var cc = new Context(0);
var stack = [];
var pc = 0;
var cmpEx = 0;

//Initialise la machine virtuelle
function init() {
    Context.all.clear();
    Objet.all.clear();
    cc = new Context(0);
    stack = [];
    pc = 0;
    cmpEx = 0;
    compteur = 1;
}

//Test si l'element v est bien du meme type que "type"
var erreurObjet;

function testType(type,v) {
    var tv = typeof v;
    if (tv == type) {return true}
    if (tv == "object") {
        if (v.type == type) {return true}
        throw ("erreur de type : "+(erreurObjet=v)+":"+v.type+" n'est pas de type "+type);
    }
    throw ("erreur de type : "+(erreurObjet=v)+" n'est pas de type "+type);
}

//Ajoute une cloture a la pile
function pushClot (p,ctx=cc,vs=[]) {
    stack.push(new Cloture (p,ctx,vs));
}

//Ajoute une continuation a la pile
function pushCont (b,p,ctx=cc) {
    stack.push(new Continuation(b,p,ctx));
}

//Recupere un element d'un type specifier
function pull (type){
    var v = stack.at(-1);
    if (type==undefined || testType(type,v)) return v;
    return 0;
}
function pullBo(){return pull("boolean");}
function pullNb(){return pull("number");}
function pullObj(){return pull("objet");}
function pullClot(){return pull("cloture");}

//Suprime un element dans la pile
function popStack (type){
    var v = stack.pop()
    if (testType(type,v)) return v;
}
function popBo(){return popStack("boolean");}
function popNb(){return popStack("number");}
function popClot(){return popStack("cloture");}
function popStr(){return popStack("string");}
function popObj(){return popStack("objet");}

function popNextCont(b){
    var rez;
    while (stack.length>0) {
        rez=stack.pop();
        if ((rez.type === "continuation") && (rez.genre==b)) return rez; 
    }
    throw "pile vide";
}

//Recupere une variable
function getVar(n){
    var ctx = cc;
    while (!(n in ctx.dico) && ctx.global!=undefined)
        ctx = ctx.global;
    return ctx.dico[n];
}

//Definis une variable
function setVar(ct,n,v){
    var ctx = ct;
    while (!(n in ctx.dico) && ctx.global!=undefined)
        ctx = ctx.global;
    ctx.dico[n]=v;
}

function prototyping (ob) {return new Objet (compteur++,ob);}

function newObj () {return new Objet (compteur++);}

const objNull = {type:"objet"};

function arg(n){return program[pc][n]}

function argInt(n){
    var rez=parseInt(program[pc][n]);
    if (isNaN(rez)) throw "Erreur d'argument sur "+program[pc][n];
    return rez;
}
function argNum(n){
    var rez=parseFloat(program[pc][n]);
    return rez;
}
function argBool(n){
    var rez=parseBool(program[pc][n]);
    return rez;
}

//Execute une instruction du programme
function step() {
    switch (program[pc][0]) {
    case 'AddiNb' : var i=popNb(); stack.push(popNb()+i);
    break;
    case 'Assert' : if (!popBo()) throw "assert error";
    break
    case 'BoToNb' : stack.push(popBo()+0);
    break;
    case 'BoToSt' : stack.push(popBo()+"");
    break;
    case 'CsteBo' : stack.push(argBool(1));
    break;
    case 'ConJmp' : if (!popBo()) pc += argInt(1); 
    break;
    case 'CsteNb' : stack.push(argNum(1));
    break;
    case 'CsteSt' : stack.push(arg(1).slice(1,-1));
    break;
    case 'CsteUn' : stack.push(undefined);
    break;
    case 'CALL'   : 
        var c= popClot();
        c.vars.forEach(n=>c.ctx.dico[n]=undefined);
        pushCont(true,pc,cc);
        pc = c.pc;
        cc = c.ctx;
    break;
    case 'CASE'   : 
        var i=parseInt(program[pc][1]);
        if (isNaN(i)) i=1;
        pc+= popNb()*i;
    break;
    case 'CATCH'  : pushCont(false,pc+argInt(1),cc);
    break;
    case 'CONCAT' : var i=popSt(); stack.push(popStr()+i);
    break;
    case 'CONT:'  : pushCont(argBool(2),argInt(1),cc);
    break;
    case 'COPY'   : stack.push(pull());
    break;
    case 'LOCAL'  : cc=cc.clone();
    break;
    case 'GLOBAL' : cc = cc.global;
    break;
    case 'DecArg' : 
        var cl = pullClot();
        cl.vars.push(arg(1));
    break;
    case 'DiviNB' : var i=popNb(); stack.push(popNb()/i);
    break;
    case 'DecVar' : cc.dico[arg(1)]=undefined;
    break;
    case 'DROP'   : stack.pop();
    break;
    case 'EQUAL'  : stack.push(stack.pop()===stack.pop());
    break;
    case 'ERROR'  : throw "instr ERROR";
    break;
    case 'FINAL'  : pushCont(true,pc+argInt(1),cc);
    break;
    case 'FrmPrt' : stack.push(prototyping(popObj()));
    break;
    case 'GrEqNb' : var i=popNb(); stack.push(popNb()>=i);
    break;
    case 'GrEqSt' : var i=popStr(); stack.push(popStr()>=i);
    break;
    case 'GetPrt' : stack.push(popObj()[1])
    break;
    case 'GrStNb' : var i=popNb(); stack.push(popNb()>i);
    break;
    case 'GrStSt' : var i=popStr(); stack.push(popStr()>i);
    break;
    case 'GetVar' : stack.push(getVar(arg(1)));
    break;
    case 'GetVaS' : stack.push(stack.at(-i));
    break;
    case 'HALT'   : throw "Halt";
    break;
    //case 'IsEmpt' : 
    //break;
    case 'JUMP' : pc += argInt(1);
    break;
    case 'LoEqNb' : var i=popNb(); stack.push(popNb()<=i);
    break;
    case 'LoEqSt' : var i=popStr(); stack.push(popStr()<=i);
    break;
    case 'LoStNb' : var i=popNb(); stack.push(popNb()<i);
    break;
    case 'LoStSt' : var i=popStr(); stack.push(popStr()<i);
    break;
    case 'LAMBDA' : 
    case 'NewClo' : pushClot(pc+argInt(1));
    break;
    case 'MultNb' : var i=popNb(); stack.push(popNb()*i);
    break;
    case 'MODULO' : var i=popNb(); stack.push(popNb()%i);
    break;
    case 'NotEql' : stack.push(stack.pop()!=stack.pop());
    break;
    case 'NegaNb' : stack.push(-popNb());
    break;
    case 'NewObj' : 
        if (program[pc].length>1) 
            stack.push(newObj(arg(1)));
        else stack.push(newObj());
    break;
    case 'NbToBo' : stack.push(!!popNb());
    break;
    case 'NbToSt' : stack.push(popNb()+"");
    break;
    case 'NOT'    : stack.push(!popBo());
    break;
    case 'Noop'   : ;
    break;
    case 'NULL'   : stack.push(objNull());
    break;
    case 'PRINT'  : print(stack.pop());
    break;
    case 'LOG'    : printLog(pull());
    break;
    case 'RETURN' : 
        var v = stack.pop();
        var c = popNextCont(true);
        stack.push(v);
        pc = c.pc;
        cc = c.ctx;
    break;
    case 'SetArg' : var v=stack.pop(); clot=pullClot(); var n=clot.vars.pop(); if (n) clot.ctx.dico[n]=v;
    break;
    case 'StCall' : var clot = popClot().clone(); stack.push(clot); 
    break;
    case 'SubiNb' : var i=popNb(); stack.push(popNb()-i);
    break;
    case 'SetObj' : var v=stack.pop(); pullObj().dico[arg(1)]=v;
    break;
    case 'GetObj' : 
        var obj = popObj();
        while (!(n in obj.dico) && (obj.global != undefined))
            obj = obj.global;
        stack.push(obj.dico[arg(1)]);    
    break;
    case 'StToNb' : stack.pop(parseFloat(popStr()));
    break;
    case 'SetVar' : setVar(cc,arg(1),stack.pop());
    break;
    case 'SetVaD' : setVar(cc,arg(1),stack.at(-1));
    break;
    case 'SetVaS' : stack[stack.length-arg(1)]=stack.pop(); 
    break;
    case 'SetIn'  : var v=stack.pop(); clot=pullClot(); clot.ctx.dico[arg(1)]=v;
    break;
    case 'SWAP'   : var v=stack.pop(); var v2=stack.pop(); stack.push(v); stack.push(v2);
    break;
    case 'TlCall' : 
        var c= popClot();
        c.vars.foreach(n=>c.ctx.dico[n]=undefined);
        pc = c.pc;
        cc = c.ctx;
    break;
    case 'TypeOf' : 
        var v = stack.at(-1);
        switch (typeof v) {
            case 'boolean' : stack.push(0);break;
            case 'number' : stack.push(1);break;
            case 'string' : stack.push(2);break;
            case 'undefined' : stack.push(3);break;
            case 'object' :
                switch(v.type) {
                    case 'objet' : stack.push(4);break;
                    case 'cloture' : stack.push(5);break;
                    case 'continuation' : stack.push(6);break;
                }
        }
    break;
    case 'THROW'  : 
        var v = stack.pop();
        var cont = popNextCont(false);
        stack.push(v);
        pc=cont.pc;
        cc=cont.ctx;
    break;
 }
 pc++;
 cmpEx++;
}

//Annule une execution d'instruction
function backStep(){
    let n = 0;
    let goal = cmpEx - 1;
    init();
    while(n < goal){
        step();
        n++;
    }
}