function parser (prog) {
    /*
    * labels : dictionnaire qui stock les labels et leurs positions
    * indice : Compteur d'instructeur
    */
    var labels=[];
    var indice=0;

    //Transforme une ligne de string en istruction
    function toInstr (tab,line) {
        if (tab.length==0) return [];
        if (tab[0]=="") return toInstr (tab.slice(1),line);
        if (new RegExp("\:").test(tab[0])) {
	    var spl = tab[0].split(":");
	    for (var i=0; i<spl.length-1;i++) labels[spl[i]] = indice;
	    tab[0]=spl[spl.length-1];
	    return toInstr (tab,line);
        }
        if (new RegExp("^\:$").test(tab[1])) {
            labels[tab[0]] = indice;
	    tab[1]=tab[1].slice(1);
	    return toInstr (tab.slice(1),line);
        }
        for (const instr in Instructions) {
            if (Instructions[instr].test(tab[0])) {
                tab[0]=instr;
                indice++;
                return [tab];
            }
        }
        if (! rgexp_Commentaire.test(tab[0]))
            throw ("Erreur l."+(line+1)+" : Instruction \""+tab[0]+"\" non reconnue.");
        return [];
    }

    //Remplace les labels par leurs indice dans le tableau
    function unlabel (tab,i) {
        if ((tab[0]=="ConJmp" || tab[0]=="JUMP" || tab[0]=="NewClo") && rgexp_LABEL.test(tab[1])){
            tab[1] = labels[tab[1]]-i-1;
        }
        return tab;
    }

    label=[];
    program = 
        prog
        .split("\n")
        .map(x => x.split(" ").filter(x=>x!=""))
        .flatMap(toInstr)
        .map(unlabel)

    }
