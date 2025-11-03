// src/hooks/useOnClickOutside.ts
import { useEffect, RefObject } from 'react';

type AnyEvent = MouseEvent | TouchEvent;

export function useOnClickOutside<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T>,
  handler: (event: AnyEvent) => void,
): void {
  useEffect(() => {
    const listener = (event: AnyEvent) => {
      const el = ref?.current;
      // Se o clique for dentro do elemento, não faz nada
      if (!el || el.contains(event.target as Node)) {
        return;
      }
      // Se o clique for fora, chama a função handler
      handler(event);
    };

    // Adiciona os "ouvintes" de evento
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    // Limpa os "ouvintes" quando o componente for desmontado
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}