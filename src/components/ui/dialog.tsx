import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
interface Props {
  title: string;
  close: () => void;
  children: React.ReactNode;
}
export function Modal({ title, close, children }: Props) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/45" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 -translate-1/2 z-50 max-h-[90dvh] w-[min(460px,94vw)] overflow-auto bg-panel p-6 rounded-2xl shadow-xl"
        >
          <Dialog.Title className="mb-5 text-xl font-bold">
            {title}
          </Dialog.Title>
          <Dialog.Close aria-label="關閉" className="absolute right-5 top-6">
            <X />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
