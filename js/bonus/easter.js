function addElement(txt, type, id){
    const body = this.document.querySelector("body");
    const newp = this.document.createElement(type);
    newp.setAttribute("id", id);
    let b = this.document.createTextNode(txt);
    newp.appendChild(b);
    body.appendChild(newp);
}

window.addEventListener("DOMContentLoaded", (event) => {
    const d = new Date;
    addElement("Happy New Year " + d.getFullYear(), "h1", "easter.h1");
    addElement("Happy New Month " + d.getMonth(), "h1", "easter.h1");
    addElement("Dedicace a MenDeluxe", "h2", "easter.h2");
});