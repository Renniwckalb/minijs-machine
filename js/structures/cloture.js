//Represente une cloture
class Cloture{
    /*
    * type : type de la variable
    * pc   : program compteur?, indique l'instruction à executer
    * ctx  : contexte
    * vars : variable fermeture
    */
    type= "cloture";
    pc;
    ctx;
    vars;

    //Constructeur, initialise les valeurs
    constructor(pc,ctx,vs){
        this.pc = pc;
        this.ctx = ctx;
        this.vars = vs;
    }

    //Creer une copie du code
    clone(){
        return new Cloture (
            this.pc,
            this.ctx.clone(),
            this.vars.slice()
        );
    }
    
    //Fait en sorte que la cloture est atteignable par le garbage collector
    reachedByGC(){
        this.ctx.reachedByGC()
    }
}