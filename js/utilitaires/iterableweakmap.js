class IterableWeakMap {
  refMap = new Map();
 
  //Construit une liste d'une paire d'element key value
  constructor(iterable=[]) {
    for (const [key,value] of iterable) {
      this.set(key,value);
    }
  }

  //Ajoute des elements dans la liste
  set(key,value) {
    const ref = new WeakRef(value);
    this.refMap.set(key,ref);
  }

  //Recupere un element dans la liste
  get(key) {
    return this.refMap.get(key).deref();
  }

  //Permet l'iteration sur les valeurs vlaide
  *[Symbol.iterator]() {
    var list =[];
    for (const [key,value] of this.refMap) {
      if (value.deref()==undefined) list.push(key);
      else yield value.deref();
    }
    list.forEach(this.refMap.delete);
  }
}
