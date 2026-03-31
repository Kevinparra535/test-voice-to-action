import { RegexIntentParser } from '../pipeline/RegexIntentParser';

describe('RegexIntentParser', () => {
  let parser: RegexIntentParser;

  beforeEach(() => {
    parser = new RegexIntentParser();
  });

  // ── Navigate intents ────────────────────────────────────────────────────

  describe('navigate intents', () => {
    it('should parse "ir a Home"', async () => {
      const intent = await parser.interpret('ir a Home');
      expect(intent).toEqual({ action: 'navigate', screen: 'Home' });
    });

    it('should parse "go to settings"', async () => {
      const intent = await parser.interpret('go to settings');
      expect(intent).toEqual({ action: 'navigate', screen: 'Settings' });
    });

    it('should parse "navegar a transferencias"', async () => {
      const intent = await parser.interpret('navegar a transferencias');
      expect(intent).toEqual({ action: 'navigate', screen: 'Transferencias' });
    });

    it('should parse "abrir movimientos"', async () => {
      const intent = await parser.interpret('abrir movimientos');
      expect(intent).toEqual({ action: 'navigate', screen: 'Movimientos' });
    });
  });

  // ── Tap intents ─────────────────────────────────────────────────────────

  describe('tap intents', () => {
    it('should parse "pulsar comenzar"', async () => {
      const intent = await parser.interpret('pulsar comenzar');
      expect(intent).toEqual({ action: 'tap', label: 'comenzar' });
    });

    it('should parse "press submit"', async () => {
      const intent = await parser.interpret('press submit');
      expect(intent).toEqual({ action: 'tap', label: 'submit' });
    });

    it('should parse "tocar enviar"', async () => {
      const intent = await parser.interpret('tocar enviar');
      expect(intent).toEqual({ action: 'tap', label: 'enviar' });
    });
  });

  // ── Fill intents ────────────────────────────────────────────────────────

  describe('fill intents', () => {
    it('should parse "escribir 50000 en monto"', async () => {
      const intent = await parser.interpret('escribir 50000 en monto');
      expect(intent).toEqual({ action: 'fill', value: '50000', field: 'monto' });
    });

    it('should parse "type hello in search"', async () => {
      const intent = await parser.interpret('type hello in search');
      expect(intent).toEqual({ action: 'fill', value: 'hello', field: 'search' });
    });
  });

  // ── Confirm intents ─────────────────────────────────────────────────────

  describe('confirm intents', () => {
    it.each(['confirmar', 'sí', 'si', 'yes', 'confirm', 'aceptar', 'ok'])(
      'should parse "%s" as confirm',
      async (word) => {
        const intent = await parser.interpret(word);
        expect(intent).toEqual({ action: 'confirm' });
      },
    );
  });

  // ── Cancel intents ──────────────────────────────────────────────────────

  describe('cancel intents', () => {
    it.each(['cancelar', 'no', 'cancel', 'salir', 'volver'])(
      'should parse "%s" as cancel',
      async (word) => {
        const intent = await parser.interpret(word);
        expect(intent).toEqual({ action: 'cancel' });
      },
    );
  });

  // ── Read screen intent ──────────────────────────────────────────────────

  describe('read screen intents', () => {
    it('should parse "leer pantalla"', async () => {
      const intent = await parser.interpret('leer pantalla');
      expect(intent).toEqual({ action: 'read_screen' });
    });

    it('should parse "read screen"', async () => {
      const intent = await parser.interpret('read screen');
      expect(intent).toEqual({ action: 'read_screen' });
    });

    it('should parse "qué hay"', async () => {
      const intent = await parser.interpret('qué hay');
      expect(intent).toEqual({ action: 'read_screen' });
    });
  });

  // ── Unknown intents ─────────────────────────────────────────────────────

  describe('unknown intents', () => {
    it('should return unknown for unrecognized input', async () => {
      const intent = await parser.interpret('asdfgh');
      expect(intent).toEqual({ action: 'unknown', utterance: 'asdfgh' });
    });
  });
});
