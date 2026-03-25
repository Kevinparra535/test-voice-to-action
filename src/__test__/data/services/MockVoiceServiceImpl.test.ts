import { MockVoiceServiceImpl } from '@/data/services/MockVoiceServiceImpl';

describe('MockVoiceServiceImpl', () => {
  let service: MockVoiceServiceImpl;

  beforeEach(() => {
    service = new MockVoiceServiceImpl();
  });

  // ── Navigate intents ────────────────────────────────────────────────────────

  describe('navigate intents', () => {
    it('should parse "ir a Home"', () => {
      const intent = service.parseIntent('ir a Home');
      expect(intent).toEqual({ action: 'navigate', screen: 'Home' });
    });

    it('should parse "go to settings"', () => {
      const intent = service.parseIntent('go to settings');
      expect(intent).toEqual({ action: 'navigate', screen: 'Settings' });
    });

    it('should parse "navegar a transferencias"', () => {
      const intent = service.parseIntent('navegar a transferencias');
      expect(intent).toEqual({ action: 'navigate', screen: 'Transferencias' });
    });

    it('should parse "abrir movimientos"', () => {
      const intent = service.parseIntent('abrir movimientos');
      expect(intent).toEqual({ action: 'navigate', screen: 'Movimientos' });
    });
  });

  // ── Tap intents ─────────────────────────────────────────────────────────────

  describe('tap intents', () => {
    it('should parse "pulsar comenzar"', () => {
      const intent = service.parseIntent('pulsar comenzar');
      expect(intent).toEqual({ action: 'tap', label: 'comenzar' });
    });

    it('should parse "press submit"', () => {
      const intent = service.parseIntent('press submit');
      expect(intent).toEqual({ action: 'tap', label: 'submit' });
    });

    it('should parse "tocar enviar"', () => {
      const intent = service.parseIntent('tocar enviar');
      expect(intent).toEqual({ action: 'tap', label: 'enviar' });
    });
  });

  // ── Fill intents ────────────────────────────────────────────────────────────

  describe('fill intents', () => {
    it('should parse "escribir 50000 en monto"', () => {
      const intent = service.parseIntent('escribir 50000 en monto');
      expect(intent).toEqual({ action: 'fill', value: '50000', field: 'monto' });
    });

    it('should parse "type hello in search"', () => {
      const intent = service.parseIntent('type hello in search');
      expect(intent).toEqual({ action: 'fill', value: 'hello', field: 'search' });
    });
  });

  // ── Confirm intents ─────────────────────────────────────────────────────────

  describe('confirm intents', () => {
    it.each(['confirmar', 'sí', 'si', 'yes', 'confirm', 'aceptar', 'ok'])(
      'should parse "%s" as confirm',
      (word) => {
        const intent = service.parseIntent(word);
        expect(intent).toEqual({ action: 'confirm' });
      },
    );
  });

  // ── Cancel intents ──────────────────────────────────────────────────────────

  describe('cancel intents', () => {
    it.each(['cancelar', 'no', 'cancel', 'salir', 'volver'])(
      'should parse "%s" as cancel',
      (word) => {
        const intent = service.parseIntent(word);
        expect(intent).toEqual({ action: 'cancel' });
      },
    );
  });

  // ── Change greeting intents ──────────────────────────────────────────────────

  describe('change greeting intents', () => {
    it('should parse "cambiar saludo a Hola mundo"', () => {
      const intent = service.parseIntent('cambiar saludo a Hola mundo');
      expect(intent).toEqual({ action: 'change_greeting', value: 'hola mundo' });
    });

    it('should parse "saludar con Buenos días"', () => {
      const intent = service.parseIntent('saludar con Buenos días');
      expect(intent).toEqual({ action: 'change_greeting', value: 'buenos días' });
    });
  });

  // ── Read screen intent ──────────────────────────────────────────────────────

  describe('read screen intents', () => {
    it('should parse "leer pantalla"', () => {
      const intent = service.parseIntent('leer pantalla');
      expect(intent).toEqual({ action: 'read_screen' });
    });

    it('should parse "read screen"', () => {
      const intent = service.parseIntent('read screen');
      expect(intent).toEqual({ action: 'read_screen' });
    });

    it('should parse "qué hay"', () => {
      const intent = service.parseIntent('qué hay');
      expect(intent).toEqual({ action: 'read_screen' });
    });
  });

  // ── Unknown intents ─────────────────────────────────────────────────────────

  describe('unknown intents', () => {
    it('should return unknown for unrecognized input', () => {
      const intent = service.parseIntent('asdfgh');
      expect(intent).toEqual({ action: 'unknown', utterance: 'asdfgh' });
    });
  });

  // ── Stubs ───────────────────────────────────────────────────────────────────

  describe('stub methods', () => {
    it('startListening should resolve', async () => {
      await expect(service.startListening()).resolves.toBeUndefined();
    });

    it('stopListening should return empty string', async () => {
      const result = await service.stopListening();
      expect(result).toBe('');
    });

    it('speak should resolve', async () => {
      await expect(service.speak('hello')).resolves.toBeUndefined();
    });
  });
});
