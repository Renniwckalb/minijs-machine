class Objet extends Dictionary {
    /*
    * all   : Stock tout les objets creer
    * typer : Toujours Objet
    */
    static all = new Map();
    type="objet";

    //Constructeur, initialise un objet et le stock dans Objet.all
    constructor(id,global) {
        super(id,global);
        this.dico.__proto__=global;
        Objet.all.set("objet"+id,this)
    }
    //Marque tout les objets pour le Garbage collecteur
    static initGC() {
        for (const [key,objet] of Objet.all) {
            objet.startGC();
        }
    }

    //Suprime tout les objets non atteignable pas le garbage collecteur
    static endGC(){
        for (id in Objet.all) if (Objet.all.get(id).GCed) Objet.all.delete(id);
    }
}