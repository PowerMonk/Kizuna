import QrScanner from "qr-scanner";

interface DemoMember {
  name: string;
  initials: string;
  detail: string;
}

const demoMembers = new Map<string, DemoMember>([
  ["KZ-MEMBER-1042", { name: "Mariana López", initials: "ML", detail: "Miembro desde marzo · 8 visitas" }],
  ["KZ-MEMBER-2085", { name: "Jorge Ramírez", initials: "JR", detail: "Miembro desde enero · 14 visitas" }],
]);

const scannerRoot = document.querySelector<HTMLElement>("[data-staff-scanner]");

if (scannerRoot) {
  const idleView = scannerRoot.querySelector<HTMLElement>("[data-scan-idle]");
  const liveView = scannerRoot.querySelector<HTMLElement>("[data-scan-live]");
  const video = scannerRoot.querySelector<HTMLVideoElement>("[data-qr-video]");
  const startButton = scannerRoot.querySelector<HTMLButtonElement>("[data-start-scan]");
  const stopButton = scannerRoot.querySelector<HTMLButtonElement>("[data-stop-scan]");
  const status = scannerRoot.querySelector<HTMLElement>("[data-scan-status]");
  const dialog = document.querySelector<HTMLDialogElement>("[data-customer-dialog]");
  const name = dialog?.querySelector<HTMLElement>("[data-member-name]");
  const initials = dialog?.querySelector<HTMLElement>("[data-member-initials]");
  const detail = dialog?.querySelector<HTMLElement>("[data-member-detail]");
  const confirmButton = dialog?.querySelector<HTMLButtonElement>("[data-confirm-customer]");

  if (
    idleView &&
    liveView &&
    video &&
    startButton &&
    stopButton &&
    status &&
    dialog &&
    name &&
    initials &&
    detail &&
    confirmButton
  ) {
    let scanner: QrScanner | undefined;

    const stopScanner = async () => {
      if (!scanner) return;
      scanner.stop();
      liveView.classList.add("hidden");
      idleView.classList.remove("hidden");
    };

    const findMember = (rawValue: string): DemoMember | undefined => {
      const token = rawValue.trim().split(":").at(-1) ?? "";
      return demoMembers.get(token);
    };

    startButton.addEventListener("click", async () => {
      status.textContent = "Solicitando acceso a la cámara…";
      idleView.classList.add("hidden");
      liveView.classList.remove("hidden");

      scanner ??= new QrScanner(
        video,
        (result) => {
          const member = findMember(result.data);
          void stopScanner();

          if (!member) {
            status.textContent = "Este código no pertenece a una cuenta de demostración. Intenta con otra cartera.";
            return;
          }

          name.textContent = member.name;
          initials.textContent = member.initials;
          detail.textContent = member.detail;
          status.textContent = "Código leído. Confirma el nombre con el cliente.";
          dialog.showModal();
        },
        {
          preferredCamera: "environment",
          maxScansPerSecond: 8,
          returnDetailedScanResult: true,
        },
      );

      try {
        await scanner.start();
        status.textContent = "Cámara activa. Centra el código en el marco.";
      } catch {
        await stopScanner();
        status.textContent = "No pudimos abrir la cámara. Revisa los permisos del navegador e inténtalo de nuevo.";
      }
    });

    stopButton.addEventListener("click", () => {
      void stopScanner();
      status.textContent = "Cámara pausada.";
    });

    dialog.querySelectorAll<HTMLButtonElement>("[data-close-dialog]").forEach((button) => {
      button.addEventListener("click", () => dialog.close());
    });

    confirmButton.addEventListener("click", () => {
      dialog.close();
      status.textContent = `${name.textContent} confirmado. Listo para continuar con su visita.`;
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    window.addEventListener("pagehide", () => {
      scanner?.stop();
    });
  }
}
