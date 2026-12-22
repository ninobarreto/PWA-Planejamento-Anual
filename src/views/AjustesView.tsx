import React, {useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {getStorageByteSize, SCHEMA_VERSION} from '../store/storage';
import {formatBytes} from '../utils/format';

interface AjustesViewProps {
  year: number;
  hasExamples: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  onExportBackup: () => void;
  onSelectRestoreFile: (file: File) => void;
  onInstallApp: () => void;
  onRequestClearAll: () => void;
  onLoadExamples: () => void;
  onRemoveExamples: () => void;
}

export const AjustesView: React.FC<AjustesViewProps> = ({
  year,
  hasExamples,
  isInstalled,
  isOnline,
  onExportBackup,
  onSelectRestoreFile,
  onInstallApp,
  onRequestClearAll,
  onLoadExamples,
  onRemoveExamples,
}) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const storageSize = getStorageByteSize();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectRestoreFile(file);
    }
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Ajustes</h1>
        <p className="mt-1.5 text-sm font-medium text-[#0F766E]">
          Seus dados ficam neste aparelho.
        </p>
        <p className="mt-0.5 text-sm text-slate-600">
          Sem cadastro e sem login. Use o backup para guardar uma cópia segura quando quiser.
        </p>
      </div>

      {/* Apenas as 4 ações principais visíveis */}
      <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* 1. Backup (exportar) */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Backup (exportar)</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Baixe um arquivo com todos os seus registros deste aparelho.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            Exportar backup
          </button>
        </div>

        {/* 2. Restaurar */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Restaurar</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Recupere seus dados a partir de um arquivo de backup salvo antes.
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Selecionar arquivo de backup para restaurar"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <Upload className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              Restaurar backup
            </button>
          </div>
        </div>

        {/* 3. Instalar app */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Instalar app</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {isInstalled
                ? 'O Planejamento Anual já está instalado na tela inicial deste aparelho.'
                : 'Adicione à tela inicial para abrir rápido e usar mesmo sem internet.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onInstallApp}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap"
          >
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            {isInstalled ? 'App instalado' : 'Instalar app'}
          </button>
        </div>

        {/* 4. Limpar dados */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Limpar dados</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Apaga todos os registros salvos neste navegador e volta ao estado vazio.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestClearAll}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Limpar dados
          </button>
        </div>
      </div>

      {/* Seção Avançado recolhida por padrão */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          aria-expanded={advancedOpen}
          className="flex min-h-[52px] w-full items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-slate-50 sm:px-5"
        >
          <span className="text-sm font-bold text-slate-800">Avançado</span>
          {advancedOpen ? (
            <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {advancedOpen && (
          <div className="space-y-4 border-t border-slate-200 px-4 py-4 text-sm sm:px-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-slate-900">Itens [Exemplo] em {year}</p>
                <p className="text-xs text-slate-600">
                  Carregue itens marcados com [Exemplo] só para testar ou remova-os depois.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onLoadExamples}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Carregar [Exemplo]
                </button>
                {hasExamples && (
                  <button
                    type="button"
                    onClick={onRemoveExamples}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap"
                  >
                    Remover [Exemplo]
                  </button>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:grid-cols-3">
              <div>
                <dt className="text-slate-500">Armazenamento local</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-800 tabular-nums">
                  {formatBytes(storageSize)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Formato dos dados</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                  Local v{SCHEMA_VERSION}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Conexão atual</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">
                  {isOnline ? 'Online (cache offline ativo)' : 'Offline (usando dados locais)'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </section>
    </div>
  );
};
