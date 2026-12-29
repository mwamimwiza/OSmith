import { Callout } from '../components/ui'
import { TIMEZONE_REGIONS, zoneCity } from '../data/catalog'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { Guide } from '../vbox/Guide'
import { accentFor, InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

function formatLocalTime(timeZone: string, locale: string, unknownLabel: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(new Date())
  } catch {
    return unknownLabel
  }
}

export function RegionStep() {
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const updateInstaller = useStore((s) => s.updateInstaller)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { lang, t } = useT()
  const accent = accentFor(form.vm.ostype)

  const zoneGroup = TIMEZONE_REGIONS.find((r) => r.region === installer.region) ?? TIMEZONE_REGIONS[0]
  const localTime = formatLocalTime(installer.timezone, lang === 'fr' ? 'fr-FR' : 'en-GB', t('Unknown time zone', 'Fuseau horaire inconnu'))

  function pickRegion(region: string) {
    const first = TIMEZONE_REGIONS.find((r) => r.region === region)?.zones[0]
    updateInstaller(first ? { region, timezone: first.tz } : { region })
  }

  return (
    <>
      <VmSession>
        <InstallerScreen active="region" footer={<InstallerFooter onBack={back} onNext={next} nextLabel={t('Next', 'Suivant')} />}>
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">{t('Where are you?', 'Où êtes-vous ?')}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'Choose your region and the city near you. The installer sets the time zone from the city, so the clock and the date on your new system are right.',
              'Choisissez votre région et la ville la plus proche. L’installateur règle le fuseau horaire à partir de la ville, pour que l’heure et la date de votre nouveau système soient justes.',
            )}
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-[12.5px] font-medium text-slate-700">{t('Region', 'Région')}</p>
              <div
                className="overflow-hidden rounded-lg border border-slate-300 bg-white"
                role="radiogroup"
                aria-label={t('Region', 'Région')}
                data-guide="region-list"
              >
                <ul className="divide-y divide-slate-100">
                  {TIMEZONE_REGIONS.map((r) => {
                    const active = installer.region === r.region
                    return (
                      <li key={r.region}>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => pickRegion(r.region)}
                          className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] transition ${
                            active ? 'font-medium text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                          style={active ? { backgroundColor: `${accent}1f` } : undefined}
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                              active ? '' : 'border-slate-300'
                            }`}
                            style={active ? { borderColor: accent } : undefined}
                          >
                            {active ? (
                              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
                            ) : null}
                          </span>
                          {t(r.region, r.regionFr)}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[12.5px] font-medium text-slate-700">{t('City', 'Ville')}</p>
              <div
                className="overflow-hidden rounded-lg border border-slate-300 bg-white"
                role="radiogroup"
                aria-label={t('City and time zone', 'Ville et fuseau horaire')}
              >
                <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto">
                  {zoneGroup.zones.map((z) => {
                    const active = installer.timezone === z.tz
                    return (
                      <li key={z.tz}>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => updateInstaller({ timezone: z.tz })}
                          className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] transition ${
                            active ? 'font-medium text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                          style={active ? { backgroundColor: `${accent}1f` } : undefined}
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                              active ? '' : 'border-slate-300'
                            }`}
                            style={active ? { borderColor: accent } : undefined}
                          >
                            {active ? (
                              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
                            ) : null}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{t(z.city, z.cityFr)}</span>
                          <span className="shrink-0 font-mono text-[10.5px] text-slate-400">{z.tz}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-[12.5px]">
            <p className="text-slate-500">
              {t('Time zone:', 'Fuseau horaire :')} <span className="font-mono font-semibold text-slate-900">{installer.timezone}</span> (
              {zoneCity(installer.timezone)})
            </p>
            <p className="mt-1 text-slate-700">
              {t('Local time here:', 'Heure locale ici :')} <span className="font-medium text-slate-900">{localTime}</span>
            </p>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Callout tone="info" title={t('One clock, many zones', 'Une horloge, plusieurs fuseaux')}>
              {t(
                'Linux keeps the hardware clock in UTC. The time zone turns it into the local time you see. This also sets the language of dates and the default keyboard layout in some desktops.',
                'Linux garde l’horloge matérielle en UTC. Le fuseau horaire la transforme en heure locale. Ce réglage règle aussi la langue des dates et, dans certains bureaux, la disposition de clavier par défaut.',
              )}
            </Callout>
            <Callout tone="tip" title={t('Change it later', 'Changez-le plus tard')}>
              {t('On the installed system run', 'Sur le système installé, exécutez')} <code>timedatectl set-timezone {installer.timezone}</code>
              {t(', or change it in Settings → Date & Time.', ', ou changez-le dans Réglages → Date et heure.')}
            </Callout>
          </div>
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('region', lang)}
        target="region-list"
        title={t('Choose your region and city', 'Choisissez votre région et votre ville')}
        text={t(
          'First click your region, then the city near you. The time zone is set from the city. The clock on your new system will use it.',
          "Cliquez d'abord sur votre région, puis sur la ville la plus proche. Le fuseau horaire est réglé à partir de la ville. L'horloge de votre nouveau système l'utilisera.",
        )}
      />
    </>
  )
}
