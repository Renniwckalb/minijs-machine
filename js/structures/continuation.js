//Represente les continuations dans le mini JS
class Continuation{
    /*
    * type  : type de la variable
    * pc    : program compteur?, indique l'instruction à executer
    * ctx   : contexte
    * genre : type de continuation (boolean)
    */
    type = "continuation";
    pc;
    ctx;
    genre;

    //Initialise une continuation
    constructor(genre,pc,ctx){
        this.genre = genre;
        this.pc = pc;
        this.ctx = ctx;
    }

    //Marque que le contexte est atteignable par le Garbage Collecteur
    reachedByGC(){
        this.ctx.reachedByGC();
    }
}