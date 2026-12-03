class EventBus {
  #listeners = new Map();

  suscribir(evento, listener) {
    if (!this.#listeners.has(evento)) {
      this.#listeners.set(evento, new Set());
    }
    this.#listeners.get(evento).add(listener);
    return () => this.#listeners.get(evento)?.delete(listener);
  }

  async publicar(evento, datos) {
    const listeners = [...(this.#listeners.get(evento) || [])];
    await Promise.all(listeners.map(listener => listener(datos)));
  }
}

module.exports = EventBus;
