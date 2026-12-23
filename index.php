<!DOCTYPE html>
<html>
<?php if(isset($_GET["easter"]) && $_GET["easter"] == "newYear"){ ?>
        <head>
            <title>mini-JS machine</title>
            <script type="text/javascript" src="js/bonus/easter.js"></script>
        </head>
        <body>
        </body>
<?php } else {?>
  <head>
    <title>mini-JS machine</title>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <link rel="stylesheet" href="css/style.css">
    <script type="text/javascript" src="js/structures/dictionary.js"></script>
    <script type="text/javascript" src="js/structures/context.js"></script>
    <script type="text/javascript" src="js/structures/continuation.js"></script>
    <script type="text/javascript" src="js/structures/cloture.js"></script>
    <script type="text/javascript" src="js/structures/objet.js"></script>
    <script type="text/javascript" src="js/analyse/lexer.js"></script>
    <script type="text/javascript" src="js/analyse/parser.js"></script>
    <script type="text/javascript" src="js/affichage/display.js"></script>
    <script type="text/javascript" src="js/execution/interpreter.js"></script>
    <script src="https://ajax.googleapis.com/ajax/libs/jquery/2.1.1/jquery.min.js"></script>
    <script src="https://ajax.googleapis.com/ajax/libs/jqueryui/1.12.0/jquery-ui.min.js"></script>
</head>
<body>
<div id="flexcontainer">
    <div id="textcontainer">
        <textarea id="code" style="border: 2px solid red;" rows="30" cols="20">
<?php
    // Partie PHP pour lire le code depuis l'URL
    if(isset($_GET["code"])){
        $decodedCode = base64_decode($_GET["code"]);
        $code = htmlspecialchars(urldecode($decodedCode), ENT_QUOTES, "UTF-8");
        echo $code;
    }
    else{
    // Code par défaut
echo trim("CstBo false
CndJump a
b: DecVar f
NewClo f
DecArg x
SetVar f
# fin entête
GetVar f
StCall
CsteNb 1
SetArg
Call
SetVar g1
GetVar f
StCall
CsteNb 0
SetArg
Call
SetVar g2
GetVar g1
StCall
GetVar g1
StCall
GetVar g2
StCall
GetVar g2
StCall
CsteNb 10
SetArg
Call
SetArg
Call
SetArg
Call
SetArg
Call
Halt
# fonction f
f: DecVar y
DecVar g
NewClo g
DecArg z
SetVar g
GetVar x
SetVar y
GetVar g
Return
# fonction g
g: GetVar y
GetVar z
AddiNb
SetVar y
GetVar y
Return
a: CstBo false
CndJump b");
    }
    ?></textarea>
    </div>
    <div id="buttoncontainer">
        <button onclick="charger()">Charger</button></br>
        <div id="otherbuttoncontainer"></div>
        <div id="infocontainer"></div>
    </div>
    <div id="execcontainer"></div>
</div>
<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
    <defs>
        <marker
            id="arrowhead"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" />
        </marker>
        <marker
            id="arrowheadctx"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            fill="rgb(241, 141, 141)"
            orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" />
        </marker>
    </defs>
    <g fill="none" id="arrows" stroke="black" stroke-width="1" marker-end="url(#arrowhead)">
    </g>
</svg>

      
    
</body>
<?php } ?>
</html>