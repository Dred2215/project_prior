// diz ao TS que o SlotProps exportado pelo radix-ui/react-slot aceita asChild
import "@radix-ui/react-slot";

declare module "@radix-ui/react-slot" {
  interface SlotProps {
    /**
     * Quando true, o Slot não renderiza a wrapper e injeta
     * os atributos diretamente no elemento filho.
     */
    asChild?: boolean;
  }
}
