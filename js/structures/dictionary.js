//Base pour les dictionaires
class Dictionary{
    /*
    * dico   : Objet pour stocker les paires cle-valeurs
    * id     : Identifiant unique
    * global : Reference a son parent
    * GCed   : Variable qui indique si il est marque par le Garbage Collector
    */
    dico={};
    id;
    global;
    GCed;

    //Constructeur, initialise un dictionnaire
    constructor(id,global){
        this.id = id;
        this.global = global;
    }

    //Marque l'objet pour le Garbage Collecteur
    startGC(){
        this.GCed = true;
    }

    //Fait en sorte que les elements soit atteignable par le Garbage Collecteur
    reachedByGC(){
	    if (this.GCed){
                this.GCed=false;
	        if (this.global !== undefined)
                this.global.reachedByGC();
            for (const key in this.dico) {
	    	    if (typeof this.dico[key] == 'object') 
                    this.dico[key].reachedByGC();
            }
	    }
    }
}
