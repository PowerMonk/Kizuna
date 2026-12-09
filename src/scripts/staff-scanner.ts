import QrScanner from "qr-scanner";

interface DemoMember {
  name: string;
  initials: string;
  detail: string;
}

const demoMembers = new Map<string, DemoMember>([
  ["KZ-MEMBER-1042", { name: "Karol Cruz", initials: "KC", detail: "Miembro desde agosto · 8 visitas" }],
  ["KZ-MEMBER-2085", { name: "Jorge Ramírez", initials: "JR", detail: "Miembro desde enero · 14 visitas" }],
]);

const manualCodes = new Map([
  ["482193", "KZ-MEMBER-1042"],
  ["208521", "KZ-MEMBER-2085"],
]);

const scannerRoot = document.querySelector<HTMLElement>("[data-staff-scanner]");

if (scannerRoot) {
  const idleView = scannerRoot.querySelector<HTMLElement>("[data-scan-idle]");
  const liveView = scannerRoot.querySelector<HTMLElement>("[data-scan-live]");
  const video = scannerRoot.querySelector<HTMLVideoElement>("[data-qr-video]");
  const startButton = scannerRoot.querySelector<HTMLButtonElement>("[data-start-scan]");
  const stopButton = scannerRoot.querySelector<HTMLButtonElement>("[data-stop-scan]");
  const status = scannerRoot.querySelector<HTMLElement>("[data-scan-status]");
  const codeToggle = scannerRoot.querySelector<HTMLButtonElement>("[data-toggle-code-entry]");
  const codeForm = scannerRoot.querySelector<HTMLFormElement>("[data-code-entry]");
  const codeInput = scannerRoot.querySelector<HTMLInputElement>("[data-code-input]");
  const codeError = scannerRoot.querySelector<HTMLElement>("[data-code-error]");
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
    codeToggle &&
    codeForm &&
    codeInput &&
    codeError &&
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
      const token = rawValue.trim().toUpperCase().replace(/\s+/g, "").split(":").at(-1) ?? "";
      const memberId = demoMembers.has(token)
        ? token
        : manualCodes.get(token.replace(/\D/g, ""));
      return memberId ? demoMembers.get(memberId) : undefined;
    };

    const showMemberConfirmation = (member: DemoMember, source: string) => {
      name.textContent = member.name;
      initials.textContent = member.initials;
      detail.textContent = member.detail;
      status.textContent = `${source}. Confirma el nombre con el cliente.`;
      codeError.textContent = "";
      dialog.showModal();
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

          showMemberConfirmation(member, "Código leído");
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

    codeToggle.addEventListener("click", () => {
      const isOpening = codeForm.classList.contains("hidden");
      codeForm.classList.toggle("hidden", !isOpening);
      codeToggle.setAttribute("aria-expanded", String(isOpening));
      codeError.textContent = "";

      if (isOpening) {
        void stopScanner();
        codeInput.focus();
      }
    });

    codeForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const manualCode = codeInput.value.replace(/\D/g, "");

      if (manualCode.length !== 6) {
        codeError.textContent = "Ingresa los 6 dígitos que te compartió el cliente.";
        codeInput.focus();
        return;
      }

      const member = findMember(manualCode);
      if (!member) {
        codeError.textContent = "No encontramos ese código. Revisa los 6 dígitos e inténtalo de nuevo.";
        codeInput.focus();
        return;
      }

      codeForm.classList.add("hidden");
      codeToggle.setAttribute("aria-expanded", "false");
      codeInput.value = "";
      showMemberConfirmation(member, "Código confirmado");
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
