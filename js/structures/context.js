//Gere les contexte d'execution
class Context extends Dictionary{
    //all stock tout les contextes
    static all = new Map();

    //Constructeur, initialise un contexte, avec un id et un contexte global
    constructor(id,global) {
        super(id,global);
        Context.all.set("context"+id,this);
    }

    //Initialise le Garbage collecteur pour tout les contextes
    static initGC() {
        for (const [key,context] of Context.all) {
            context.startGC(); 
        }
    }

    //Suprime les contextes non atteignable
    static endGC(){
        for (const [id,val] of Context.all) {
            if (val.GCed) 
                Context.all.delete(id);
        }
    }

    //Creer une copie du contexte avec un nouvel id
    clone(){
        var ctx = new Context(compteur,this);
        Context.all.set("context"+compteur++,ctx);
        return ctx;
    }

}
