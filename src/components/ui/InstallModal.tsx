import React from 'react';
import {Download, Share, Smartphone} from 'lucide-react';
import {ModalSheet} from './ModalSheet';

interface InstallModalProps {
  open: boolean;
  isIOS: boolean;
  isInstalled: boolean;
  canNativePrompt: boolean;
  onNativeInstall: () => void;
  onClose: () => void;
}

export const InstallModal: React.FC<InstallModalProps> = ({
  open,
  isIOS,
  isInstalled,
  canNativePrompt,
  onNativeInstall,
  onClose,
}) => {
  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="Instalar Planejamento Anual"
      subtitle="Use como aplicativo direto na tela inicial, inclusive sem internet."
      footer={
        <div className="flex justify-end gap-2.5">
          {canNativePrompt && !isInstalled && (
            <button
              type="button"
              onClick={onNativeInstall}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Instalar agora
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            Fechar
          </button>
        </div>
      }
    >
      {isInstalled ? (
        <div className="rounded-xl border border-teal-200 bg-[#F0FDFA] p-4 text-sm text-[#0F766E]">
          O Planejamento Anual já está instalado neste aparelho.
        </div>
      ) : isIOS ? (
        <div className="space-y-3 text-sm leading-relaxed text-slate-700">
          <p className="font-semibold text-slate-900">No iPhone ou iPad (Safari):</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Toque no botão{' '}
              <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                <Share className="inline h-4 w-4" aria-hidden="true" /> Compartilhar
              </span>{' '}
              na barra do Safari.
            </li>
            <li>
              Role as opções e toque em{' '}
              <strong className="text-slate-900">Adicionar à Tela de Início</strong>.
            </li>
            <li>
              Confirme tocando em <strong className="text-slate-900">Adicionar</strong>.
            </li>
          </ol>
        </div>
      ) : (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <div className="space-y-2">
            <p className="flex items-center gap-2 font-semibold text-slate-900">
              <Smartphone className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              No celular Android (Chrome ou Edge):
            </p>
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>Toque no menu do navegador (três pontinhos no canto superior).</li>
              <li>
                Escolha <strong className="text-slate-900">Instalar aplicativo</strong> ou{' '}
                <strong className="text-slate-900">Adicionar à tela inicial</strong>.
              </li>
            </ol>
          </div>
          <div className="border-t border-slate-200 pt-3 space-y-2">
            <p className="font-semibold text-slate-900">No computador (Chrome ou Edge):</p>
            <p>
              Clique no ícone de instalação na barra de endereços ou abra o menu do navegador e
              selecione <strong className="text-slate-900">Instalar Planejamento Anual</strong>.
            </p>
          </div>
          <p className="text-xs text-slate-500">
            Se estiver abrindo em janela incorporada, abra o endereço direto no navegador para o
            botão de instalação automática aparecer.
          </p>
        </div>
      )}
    </ModalSheet>
  );
};
