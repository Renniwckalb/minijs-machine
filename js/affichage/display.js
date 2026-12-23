
/**
 * @license  CC-BY-SA (c) 2024 Flavien Breuvart
*/

/*
* Remarque technique : cerains autours des Context.all et "Objet.all" sont alambiqués.
* Originellement, les Context.all et Objet.all à affichés était dans des WeakRef et ne
* devait donc jamais être gardé en mémoire une fois sortie. Il semble que les
* WeakRef de JS soient trop fragiles (elles se transforment trop vite en ref),
* on utilise donc un GC maison. Je tiens à garder le code utilisable avec des
* WeakRef au cas où je trouve un navigateur où elles soient utilisables.
*/

var debugmod=false;
//Liste qui contient tout les elements a dessiner
let listElement = {
    objet: [],
    context: [],
    stack: undefined
};

//Nombre de contexte deja dessiner
let ctxNb = 0;

//Les Fleches a masquer
let hideArrow = {
    SN: false,
    EO: false,
    OE: false,
    BL: false,
    Loop: false
}
//Charge le code et creer tout les elements qui permet la manipulation du code
function charger () {
    var code = document.getElementById("code").value;
    document.getElementById("otherbuttoncontainer").replaceChildren();
    document.getElementById("infocontainer").replaceChildren();
    document.getElementById("execcontainer").replaceChildren();
    init();
    listElement = {
        objet: [],
        context: [],
        stack: undefined
    };
    ctxNb = 0;
    try {
        parser(code);
        const body = document.getElementById("otherbuttoncontainer");
        createButton("pas()", "Un pas", body);
        createButton("run()", "Lancer", body);
        createButton("initdisplay()", "Redessiner", body);
        createButton("reculer()", "Reculer", body);
        choixMenu();
        let x = document.createElement("p");
        x.textContent = "Masquer fleche";
        body.appendChild(x);
        createButton("hideArrows(\"OE\")", "Context a code", body);
        createButton("hideArrows(\"EO\")", "Cloture a contexte", body);
        createButton("hideArrows(\"SN\")", "Contexte a contexte", body);
        createButton("hideArrows(\"BL\")", "Jump", body);
        createButton("hideArrows(\"Loop\")", "Loop", body);
        updateURL();
        display();
    }
    catch (error) { 
        printAlert("ERR", error);
        throw error;
    }
}

//Execute le code une fois
function pas() {
    try {
        step();
        display();
    }
    catch (error) {
        if (debugmod) throw error;
        if (error!="Halt")
            printAlert("ERR", error);
    }
}

//Execute le code jusqu'a la fin du programme
function run() {
    init();
    let p = 0;
    try {while(true){
        step();
        p++;
    }}
    catch (error) {
        display();
        if (debugmod) throw error;
        if (error!="Halt")
            printAlert("ERR", error + "\nLors de la " + p + " etape de calcul");
        else
            printAlert("END", "Le code se termine en " + p + " etape de calcul");

    }
}

//Execute le code jusqu'a un element donner
function execUntilLine(l) {
    init();
    try {while(pc!=l){
        step();
        }
    display();
    }
    catch (error) {
        if (debugmod) throw error;
        if (error!="Halt")
            printAlert("ERR", error);
    }
}


//Affiche toute la partie graphique
function display() {
    ctxNb = 0;
    //Sauvegarde la position de defilement actuelle
    let codecontainer = document.getElementById("codecontainer");
    let scrollPosition = codecontainer ? codecontainer.scrollTop : 0;
    
    Context.initGC();
    Objet.initGC();
    cc.reachedByGC();
    for (val of stack)
    if (typeof val =='object')
        val.reachedByGC();
    Context.endGC();
    Objet.endGC();
    var i;
    var edges=[];
    var container = document.getElementById("execcontainer");
    container.replaceChildren();

    /*Conteneur pour les elements du code*/
    //Creation conteneur du code
    codecontainer = document.createElement("div");
    codecontainer.setAttribute("id", "codecontainer");
    codecontainer.onscroll = () => {printArrows(edges);};
    container.appendChild(codecontainer);

    //Ajout de chaque element dans le conteneur
    for (i=0;i<program.length;i++) {
        var x = document.createElement("input");
        x.setAttribute("type", "button");
        x.setAttribute("id", "line"+i);
        if (pc==i) x.setAttribute("class","pcbutton");
        else x.setAttribute("class","codebutton");
        var value = (i+"").padStart(3)+" : "+program[i].join([separator = ' ']);
        x.setAttribute("value", value.padEnd(20));
        x.setAttribute("onclick", "execUntilLine("+i+")");
        codecontainer.appendChild(x);
    }
    //Ajout dans la liste des elements a tracer
    for(i=0; i<program.length; i++){
        if(program[i][0] === "ConJmp"){
            edges.push({source : "line"+i, target : "line"+(i + parseInt(program[i][1]) + 1), type : "BL"});
        }
    }
    
    //Restaure la position de défilement après un court délai
    setTimeout(() => {
        codecontainer.scrollTop = scrollPosition;
    }, 0);
    
    /*Div pour la pile*/
    var stackcontainer = document.createElement("div");
    stackcontainer.setAttribute("id", "stackcontainer");
    stackcontainer.setAttribute("draggable",true);
    container.appendChild(stackcontainer);
    if(listElement.stack !== undefined){
        stack.style = listElement.stack;
    }
    
    $("#stackcontainer").draggable({ /*https://api.jqueryui.com/1.11/draggable/*/
        stop: function() {
            stack.style = document.getElementById($(this)[0].id).getAttribute("style");
            listElement.stack = stack.style;
        },
        drag: function() {printArrows(edges);}
    });
    if (stack.style!=undefined) stackcontainer.setAttribute("style",stack.style);
    else stack.style = stackcontainer.getAttribute("style");
    listElement.stack = stack.style;
    var n=0;
    var x=document.createElement("p");
    x.textContent="PILE";
    stackcontainer.appendChild(x);
    for (v of stack) {
        x = document.createElement("input");
        x.setAttribute("type", "button");
        var id = "stack"+n;
        x.setAttribute("id", id);
        x.setAttribute("class","stackbutton");
        var printedv=printVal(v,edges,id);
        x.setAttribute("value", printedv);
        stackcontainer.appendChild(x);
        n++;
    }

    /*Div pour les contextes*/
    var ctxcontainer = document.createElement("div");
    ctxcontainer.setAttribute("id", "ctxcontainer");
    container.appendChild(ctxcontainer);
    var id,ctx;
    for ([id,ctx] of Context.all) {
        if(idInList(id) !== undefined){
            ctx.style = idInList(id).ctx.style;
        }

        var ctxblock = document.createElement("div");
        if (ctx.id===cc.id) ctxblock.setAttribute("class","cc");
        else ctxblock.setAttribute("class","ctx");
        ctxblock.setAttribute("id",id);
        ctxblock.setAttribute("draggable",true);

        var ctxtab = document.createElement("tab");
        ctxblock.appendChild(ctxtab);
        for (key in ctx.dico) {
            var tr = document.createElement("tr");
            ctxtab.appendChild(tr);
            var v = document.createElement("th");
            tr.appendChild(v);
            v.textContent+=key;
            v = document.createElement("th");
            tr.appendChild(v);
            v.textContent+=" --> ";
            v = document.createElement("th");
            tr.appendChild(v);
            var id="map"+ctx.id+key;
            v.setAttribute("class","ctxbutton");
            v.textContent+=printVal(ctx.dico[key],edges,id);
            v.setAttribute("id",id);
        }
        ctxcontainer.appendChild(ctxblock);
        if (ctx.global) edges.push({source : id, target : "context"+(ctx.global.id), type : "SN"});
        $("#context"+ctx.id).draggable(draggableContent(edges));
    
        if (ctx.style!=undefined){
            ctxblock.setAttribute("style",ctx.style);
        }
        else {
            //Position de base
            ctxblock.style.top = "0px";
            ctxblock.style.left = "0px";
            //Si possede un parent met l'element au dessus de son parent
            if(ctx.global != undefined){
                let last = document.getElementById("context"+(ctx.global.id));
                if (parseInt(last.style.top) > parseInt(-550) + (60 * ctxNb)){
                    ctxblock.style.left = last.style.left;
                    ctxblock.style.top = (parseInt(last.style.top) + (20 * ctxNb)) + "px";
                }
                //Si ca depasse l'ecran le met decale sur la droite et le met plus bas
                else{
                    ctxblock.style.left = (parseInt(last.style.left) + 260) + "px";
                    ctxblock.style.top = (parseInt(last.style.top) + (25 * ctxNb) + 50) + "px";
                }
            }
            ctx.style = ctxblock.getAttribute("style");
        }
        ctxNb++;
    }
    /*for ([id,ctx] of Context.all) {
        let ele = this.document.getElementById(id);
        ele.addEventListener("dblclick", function (e) {
            console.log(ele);
        });
    }*/
    
    /*Div pour les Objets*/
    var objcontainer = document.createElement("div");
    objcontainer.setAttribute("id", "objcontainer");
    container.appendChild(objcontainer);
    var id,obj;
    for ([id,obj] of Objet.all) {
        var objblock = document.createElement("div");
        objblock.setAttribute("class","obj");
        objblock.setAttribute("id",id);
        objblock.setAttribute("draggable",true);
        for (key in obj.dico) {
            var y = document.createElement("div");
            y.setAttribute("class","ctxbutton");
            var id="attr"+obj.id+key;
            y.setAttribute("id",id);
            y.textContent+=key+"-->"+printVal(obj.dico[key],edges,id);
            objblock.appendChild(y);
        }
        objcontainer.appendChild(objblock);
        if (obj.global) edges.push({source : id, target : "objet"+(obj.global.id), type : "SN"});

        $("#objet"+obj.id).draggable(draggableContent(edges));
        if (obj.style!=undefined) objblock.setAttribute("style",obj.style);
        else obj.style = objblock.getAttribute("style");
    }
    updateElem();
    printArrows(edges);
}

/* draggable content have to be created ou of main function in order not to includ, in lambda-expr contexes, link to the inside of a weak ref */
/*https://api.jqueryui.com/1.11/draggable/*/
function draggableContent(edges) {
    return { 
    stop: function() {
        var ctx = Context.all.get($(this)[0].id);
        if (ctx!=undefined) {
            ctx.style = document.getElementById($(this)[0].id).getAttribute("style");
        }
    },
    drag: function() {printArrows(edges);}
    }
}

//Tracage des fleches
function printArrows(edges){
    var arrows = document.querySelector("#arrows");
    arrows.replaceChildren();
    
    for(var edge of edges){
        let sourceMatch = edge.source.match(/^map(\d+)[a-zA-Z]$/);
        let targetMatch = edge.target.match(/^context(\d+)$/);
        let divA = document.getElementById(edge.source).getBoundingClientRect();
        let divB = document.getElementById(edge.target).getBoundingClientRect();
        
        var posnA = {
            x: divA.x,
            y: divA.y,
        };
        var posnB = {
            x: divB.x,
            y: divB.y,
        };

        let arrow = document.createElementNS("http://www.w3.org/2000/svg", "path");
        if(sourceMatch && targetMatch && (sourceMatch[1] === targetMatch[1])){
            if(hideArrow.Loop === false){
                drawLoopArrow(edge);
            }
        }
        else if(edge.type === "SN" && hideArrow.SN === false){
            posnA.x += divA.width / 2;
            posnA.y += divA.height;
            posnB.x += divB.width / 2;
            posnB.y += -8;
            arrow.setAttribute("stroke", "rgb(241, 141, 141)");
            arrow.setAttribute("stroke-width", "3");
            arrow.setAttribute("marker-end", "url(#arrowheadctx)");

            let controlX = (posnA.x + posnB.x) / 2 + (posnA.y - posnB.y) / 8;
            let controlY = (posnA.y + posnB.y) / 2 + (posnB.x - posnA.x) / 8;

            var dStr = 
                "M" + posnA.x + "," + posnA.y + " " +
                "Q" + controlX + "," + controlY + " " +
                posnB.x + "," + posnB.y;
        
            arrow.setAttribute("d", dStr);
            arrows.appendChild(arrow);
        } 
        else if(edge.type === "OE" && hideArrow.OE === false){
            posnA.x += 0;
            posnA.y += divA.height / 2;
            if(posnA.x > posnB.x) posnB.x += divB.width;
            else posnB.x += 0;
            posnB.y += divB.height / 2;

            let controlX = (posnA.x + posnB.x) / 2 + (posnA.y - posnB.y) / 8;
            let controlY = (posnA.y + posnB.y) / 2 + (posnB.x - posnA.x) / 8;

            var dStr = 
                "M" + posnA.x + "," + posnA.y + " " +
                "Q" + controlX + "," + controlY + " " +
                posnB.x + "," + posnB.y;
        
            arrow.setAttribute("d", dStr);
            arrows.appendChild(arrow);
        } 
        else if(edge.type === "EO" && hideArrow.EO === false){
            posnA.x += divA.width;
            posnA.y += divA.height / 2;
            if (posnA.x > posnB.x) posnB.x += divB.width;
            else posnB.x += 0;
            posnB.y += divB.height / 2;
            let controlX = (posnA.x + posnB.x) / 2 + (posnA.y - posnB.y) / 8;
            let controlY = (posnA.y + posnB.y) / 2 + (posnB.x - posnA.x) / 8;

            var dStr = 
                "M" + posnA.x + "," + posnA.y + " " +
                "Q" + controlX + "," + controlY + " " +
                posnB.x + "," + posnB.y;
        
            arrow.setAttribute("d", dStr);
            arrows.appendChild(arrow);
        } 
        else if(edge.type === "BL" && hideArrow.BL === false){
            posnA.x += divA.width;
            posnA.y += divA.height / 2;

            posnB.x += divB.width;
            posnB.y += divB.height / 2; 

            let midX = posnA.x + 20;
            const pathData = `M ${posnA.x} ${posnA.y}
                              L ${midX} ${posnA.y}
                              L ${midX} ${posnB.y}
                              L ${posnB.x} ${posnB.y}`;
            arrow.setAttribute('d', pathData);
            arrow.setAttribute('marker-end', 'url(#arrowhead)');
            arrows.appendChild(arrow);
        }
    }
}

//Affiche les valeurs dans contexte, cloture
function printVal (v,edges,id){
    if (typeof v == 'object') {
        if (v.type =='cloture') {
            edges.push({source : id, target : "context"+v.ctx.id, type :"EO"});
            edges.push({source : id, target : "line"+v.pc, type:"OE"});
            return ('cloture['+v.vars+']');
        }
        if (v.type =='continuation') {
            edges.push({source : id, target : "context"+v.ctx.id, type :"EO"});
            edges.push({source : id, target : "line"+v.pc, type :"OE"});
            if (!v.genre) return ('ERRcontinuation');
        }
        if (v.type =='objet') {
            edges.push({source : id, target : "objet"+v.id, type :"EO"});
        }
        return v.type;
    }
    if (typeof v == 'string') return '"'+v+'"';
    return v;
}

//Fonction pour le Debug Mod
function print(v){
    printAlert("Print", printVal(v,[],""));
}
function printLog(v){
    printAlert("Log", printVal(v,[],""));
}

//Apparait un message d'alerte et le met dans la zone d'historique des alertes
/*
* str : Affichera en encadrer le contenue de str
* msg : Le message qu'on veut afficher
* Exmple de message : [END] Le code s'est terminer en 5 etape
*/
function printAlert(str, msg){
    let res = "[" + str + "] " + msg + "\n";
    document.getElementById("infocontainer").textContent = res;
    display();
    alert(res);
}

//Creer un bouton avec les parametres saisie, dans le parent definis
function createButton(fonction, nom, parent){
    let x = document.createElement("button");
    x.setAttribute("onclick", fonction);
    x.textContent = nom;
    parent.appendChild(x);
    return x;
}

//Permet d'annuler une execution
function reculer(){
    try {
        backStep();
        display();
    }
    catch (error){
        if (debugmod) throw error;
        if (error!="Halt")
            printAlert("ERR", error);
    }
}

//Execute le programme n fois
function runUntil(n){
    init();
    let p = 0;
    try {while(p < n){
        step();
        p++;
    }}
    catch (error){
        if (debugmod) throw error;
        if (error!="Halt")
            printAlert("ERR", error);
        else 
            printAlert("END", "Le code se termine en " + p + " etape de calcul");
    }
    display();
}

//Permet le traitement du nombre dans la saisie
function traiterNb() {
    const input = document.getElementById("nb");
    const nb = parseInt(input.value);
            
    if(isNaN(nb)){
        printAlert("ERR", "Veuillez entrez un nombre valide")
        return;
    }
    runUntil(nb);
}

//Tracage de tout les elements pour la partie saut d'etape
function choixMenu(){
    const body = document.getElementById("otherbuttoncontainer")
    let x = document.createElement("p");
    x.textContent = "Etape";
    body.appendChild(x);

    x = document.createElement("input");
    x.setAttribute("id", "nb");
    x.setAttribute("placeholder", "Step");
    body.appendChild(x);

    x = createButton("traiterNb()", "Valider", body)
}

//Fonction pour encoder le code dans l"URL
function updateURL(){
    const code = document.getElementById("code").value;
    const encodedCode = btoa(encodeURIComponent(code.trim()));
    const newURL = window.location.pathname + "?code=" + encodedCode;
    window.history.pushState({path:newURL}, "", newURL);
}

//Fonction qui renvoie une liste comportant tout les elements de codecontainer
function codeContaiList(){
    let list = [];
    for(let i = 0; i< program.length; i++){
        var men = document.getElementById("line"+i);
        list.push(men.id);
    }
    return list
}

//Trace une fleche sur lui meme
function drawLoopArrow(edge){
    var arrows = document.querySelector("#arrows");

    let div = document.getElementById(edge.target).getBoundingClientRect();
    let arrow = document.createElementNS("http://www.w3.org/2000/svg", "path");
    
    let startX = div.x + div.width;
    let startY = div.y + div.height;

    let endX = startX;
    let endY = startY - 25;
    
    let control1X = startX + 20;
    let control1Y = startY;
    let control2X = startX + 20;
    let control2Y = startY;
    
    var dStr = 
        "M" + startX + "," + startY + " " +
        "C" + control1X + "," + control1Y + " " +
        control2X + "," + control2Y + " " +
        endX + "," + endY;
    
    arrow.setAttribute("d", dStr);
    
    arrows.appendChild(arrow);
}

//Permet de selectionner quel fleche doit etre cacher
function hideArrows(arrow){
    if(arrow === "SN"){
        hideArrow.SN = !hideArrow.SN;
    }
    else if(arrow === "OE"){
        hideArrow.OE = !hideArrow.OE;
    }
    else if(arrow === "BL"){
        hideArrow.BL = !hideArrow.BL;
    }
    else if(arrow === "EO"){
        hideArrow.EO = !hideArrow.EO;
    }
    else if(arrow === "Loop"){
        hideArrow.Loop = !hideArrow.Loop;
    }
    display();
}

//Stock dans une liste, la totalite de tout les elements existant en cours
function updateElem(){
    listElement.context = [];
    for (let [id,ctx] of Context.all) {
        let men = document.getElementById(id);
        let deluxe = {
            id: id,
            ctx: ctx,
            style: men.style
        }
        listElement.context.push(deluxe);
    }
    for (let [id,obj] of Objet.all) {
        let men = document.getElementById(id);
        let deluxe = {
            id: id,
            objet: obj,
            style: men.style
        }
        listElement.objet.push(deluxe);
    }
}

//Cherche par id dans la liste un element enregistrer
function idInList(id){
    for (const men of listElement.context) {
        if(men.id === id){
            return men;
        }
    }
    for (const men of listElement.objet) {
        if(men.id === id){
            return men;
        }
    }
    return undefined;
}

//Pour le bouton redessiner, permet tout redessiner au position de base
function initdisplay(){
    for (const [id,ctx] of Context.all){
        ctx.style = undefined;
    }
    stack.style = undefined;
    listElement.stack = undefined;
    display();
}