import { Download, Monitor, Moon, Smartphone, Sun } from 'lucide-react'
import { useContext, useSyncExternalStore } from 'react'
import { defaults, MobileNavigation } from '../components/mobileNavigation'
import { getAppearance, getShowAppearanceToggle, setAppearance, setShowAppearanceToggle, subscribeAppearance } from '../lib/appearance'
import type { FamilySession } from './CloudAccess'
import { SecurityMethods } from './SecurityMethods'
import { WebPushSettings } from './WebPushSettings'

interface Props {
  security?: FamilySession['security']
  onDownloadRecovery?: () => void
}

export function AppSettings({ security, onDownloadRecovery }: Props) {
  return <div className="page account-settings-page">
    <div className="page-heading">
      <div><h1>Impostazioni app</h1><p>Personalizza sKey e gestisci i metodi di accesso.</p></div>
    </div>
    <div className="settings-layout">
      <div className="settings-column">
        <AppearanceSettings />
        <WebPushSettings />
      </div>
      <div className="settings-column">
        <BarSettings />
        {onDownloadRecovery && <RecoveryDownload onDownload={onDownloadRecovery} />}
      </div>
      <SecurityMethods api={security} />
    </div>
  </div>
}

function RecoveryDownload({ onDownload }: { onDownload: () => void }) {
  return <section className="settings-card">
    <div className="settings-card__heading">
      <span><Download /></span>
      <div>
        <h2>Copia di recupero</h2>
        <p>Il file JSON contiene i dati di recupero salvati su questo dispositivo. Potrebbe non includere le ultime modifiche. Conservalo in un luogo sicuro.</p>
      </div>
    </div>
    <button type="button" className="button button--secondary" onClick={onDownload}>Scarica copia</button>
  </section>
}

function AppearanceSettings() {
  const showToggle = useSyncExternalStore(subscribeAppearance, getShowAppearanceToggle)
  const appearance = useSyncExternalStore(subscribeAppearance, getAppearance)
  return <section className="settings-card">
    <div className="settings-card__heading"><span><Monitor /></span><div>
      <h2>Aspetto</h2>
      <p>In automatico sKey segue il tema del browser. Il tasto sole o luna imposta un tema fisso su questo dispositivo.</p>
    </div></div>
    <div className="appearance-options" role="group" aria-label="Aspetto">
      {([['light', 'Chiaro'], ['dark', 'Scuro'], ['auto', 'Automatico']] as const).map(([value, label]) =>
        <button key={value} type="button" aria-pressed={appearance === value} onClick={() => setAppearance(value)}>{label}</button>
      )}
    </div>
    <label className="appearance-visibility">
      <input type="checkbox" checked={showToggle} onChange={event => setShowAppearanceToggle(event.target.checked)} />
      <span>Mostra pulsante chiaro/scuro</span>
      <span aria-hidden="true"><Moon /><Sun /></span>
    </label>
  </section>
}

function BarSettings() {
  const bar = useContext(MobileNavigation)
  if (!bar) return null
  const { choices, selected, save } = bar
  return <section className="settings-card">
    <div className="settings-card__heading"><span><Smartphone /></span><div>
      <h2>Barra smartphone</h2>
      <p>Scegli le quattro voci da sinistra a destra. Se una voce è già presente, le due posizioni si scambiano.</p>
    </div></div>
    <div className="settings-form bar-settings">
      {selected.map((id, index) => <label key={index}>Posizione {index + 1}
        <select value={id} onChange={event => {
          const choice = choices.find(item => item.id === event.target.value)
          if (choice) save(selected.map((item, position) => position === index ? choice.id : item === choice.id ? id : item))
        }}>
          {choices.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>)}
    </div>
    <p className="settings-card__note">Le preferenze si salvano automaticamente nel tuo profilo.</p>
    <button type="button" className="text-button" onClick={() => save(defaults)}>Ripristina barra predefinita</button>
  </section>
}
