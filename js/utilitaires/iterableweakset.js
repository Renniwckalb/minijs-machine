class IterableWeakSet {
  #refSet = new Set();
 
  //Construit un set de valeur
  constructor(iterable=[]) {
    for (const value of iterable) {
      this.add(value);
    }
  }

  //Ajoute un element dans le set
  add(value) {
    const ref = new WeakRef(value);
    this.#refSet.add(ref);
  }

  //Permet l'iteration sur les valeurs valide
  *[Symbol.iterator]() {
    var list =[];
    for (const ref of this.#refSet) {
      const value = ref.deref();
      if (value==undefined) list.push(ref);
      else yield value;
    }
    list.forEach(this.#refSet.delete);
  }
}
