import { useT } from '../i18n'
import { guideStep } from '../stepsMeta'
import { Guide } from '../vbox/Guide'
import { ManagerWindow } from '../vbox/ManagerWindow'

export function WelcomeStep() {
  const { t, lang } = useT()
  return (
    <>
      <ManagerWindow hasVm={false} />
      <Guide
        step={guideStep('welcome', lang)}
        target="new"
        title={t('Create your first virtual machine', 'Créez votre première machine virtuelle')}
        text={t(
          'Click New in the toolbar. VirtualBox opens the Create Virtual Machine dialog, just like the real program.',
          'Cliquez sur Nouvelle dans la barre d\'outils. VirtualBox ouvre la fenêtre Créer une machine virtuelle, comme le vrai programme.',
        )}
      />
    </>
  )
}
