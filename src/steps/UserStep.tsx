import { useState } from 'react'
import { Callout } from '../components/ui'
import { useT } from '../i18n'
import { LearnMore } from '../installer/diskUi'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { fullNameError, passwordLabel, passwordScore, userErrors } from '../validation'
import { vBtn, vInput } from '../vbox/controls'
import { Guide } from '../vbox/Guide'
import { InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

const STRENGTH_COLORS = ['bg-rose-500', 'bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-emerald-500']
const STRENGTH_TEXT = ['text-rose-600', 'text-rose-600', 'text-amber-600', 'text-sky-600', 'text-emerald-600']
const STRENGTH_FR = ['Trop court', 'Faible', 'Moyen', 'Bon', 'Fort']

export function UserStep() {
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const user = form.user
  const updateUser = useStore((s) => s.updateUser)
  const updateInstaller = useStore((s) => s.updateInstaller)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const [showPassword, setShowPassword] = useState(false)

  const errors = userErrors(user, installer.confirmPassword, lang)
  const nameIssue = fullNameError(installer.fullName, lang)
  const issue = nameIssue ?? errors.username ?? errors.hostname ?? errors.password ?? errors.confirm ?? null
  const score = passwordScore(user.password)
  const filledBars = user.password ? Math.max(1, score) : 0

  return (
    <>
      <VmSession>
        <InstallerScreen
          active="user"
          footer={<InstallerFooter onBack={back} onNext={next} nextLabel={t('Next', 'Suivant')} issue={issue} />}
        >
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">
            {t('Create your account', 'Créez votre compte')}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'Linux does not use the administrator account for daily work. Create a normal user with administrator rights (sudo), and keep the root account locked.',
              "Linux n'utilise pas le compte administrateur pour le travail quotidien. Créez un utilisateur normal avec les droits d'administration (sudo) et gardez le compte root verrouillé.",
            )}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="fullname" className="mb-1 block text-[13px] font-medium text-slate-800">
                {t('Your name', 'Votre nom')}
              </label>
              <input
                id="fullname"
                className={vInput}
                value={installer.fullName}
                maxLength={60}
                autoComplete="name"
                onChange={(e) => updateInstaller({ fullName: e.target.value })}
              />
              {nameIssue ? (
                <p className="mt-1 text-[11.5px] text-rose-600" role="alert">
                  {nameIssue}
                </p>
              ) : (
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                  {t('The name shown on the login screen. Spaces are allowed.', "Le nom affiché sur l'écran de connexion. Les espaces sont permis.")}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="hostname" className="mb-1 block text-[13px] font-medium text-slate-800">
                {t("Your computer's name", 'Le nom de votre ordinateur')}
              </label>
              <input
                id="hostname"
                className={`${vInput} font-mono`}
                value={user.hostname}
                onChange={(e) => updateUser({ hostname: e.target.value })}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
              {errors.hostname ? (
                <p className="mt-1 text-[11.5px] text-rose-600" role="alert">
                  {errors.hostname}
                </p>
              ) : (
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                  {t(
                    'The host name on the network. Lowercase letters, digits and dashes.',
                    'Le nom d’hôte sur le réseau. Lettres minuscules, chiffres et tirets.',
                  )}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="username" className="mb-1 block text-[13px] font-medium text-slate-800">
                {t('Your username', 'Votre nom d’utilisateur')}
              </label>
              <input
                id="username"
                data-guide="username"
                className={`${vInput} font-mono`}
                value={user.username}
                onChange={(e) => updateUser({ username: e.target.value })}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
              {errors.username ? (
                <p className="mt-1 text-[11.5px] text-rose-600" role="alert">
                  {errors.username}
                </p>
              ) : (
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                  {t(
                    'Lowercase letters, digits, dash or underscore. Your home folder is',
                    'Lettres minuscules, chiffres, tiret ou tiret bas. Votre dossier personnel est',
                  )}{' '}
                  <span className="font-mono">/home/{user.username || t('name', 'nom')}</span>.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-[13px] font-medium text-slate-800">
                {t('Choose a password', 'Choisissez un mot de passe')}
              </label>
              <div className="flex gap-2">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`${vInput} font-mono`}
                  value={user.password}
                  onChange={(e) => updateUser({ password: e.target.value })}
                  autoComplete="new-password"
                  spellCheck={false}
                />
                <button
                  type="button"
                  className={`${vBtn} shrink-0 px-3`}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  title={t('Show or hide the password you type', 'Afficher ou masquer le mot de passe saisi')}
                >
                  {showPassword ? t('Hide', 'Masquer') : t('Show', 'Afficher')}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-1 text-[11.5px] text-rose-600" role="alert">
                  {errors.password}
                </p>
              ) : null}
              {user.password ? (
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex flex-1 gap-1" aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={`h-1.5 flex-1 rounded-full ${i < filledBars ? STRENGTH_COLORS[score] : 'bg-slate-200'}`}
                      />
                    ))}
                  </div>
                  <span className={`text-[11.5px] font-semibold ${STRENGTH_TEXT[score]}`} aria-live="polite">
                    {t(passwordLabel(score), STRENGTH_FR[score])}
                  </span>
                </div>
              ) : null}
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-1 block text-[13px] font-medium text-slate-800">
                {t('Confirm password', 'Confirmez le mot de passe')}
              </label>
              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                className={`${vInput} font-mono`}
                value={installer.confirmPassword}
                onChange={(e) => updateInstaller({ confirmPassword: e.target.value })}
                autoComplete="new-password"
                spellCheck={false}
              />
              {errors.confirm ? (
                <p className="mt-1 text-[11.5px] text-rose-600" role="alert">
                  {errors.confirm}
                </p>
              ) : (
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                  {t(
                    'Type the same password again. The installer does not continue when the two fields are different.',
                    'Saisissez le même mot de passe une seconde fois. L’installateur ne continue pas si les deux champs sont différents.',
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-3 font-mono text-[12px] text-slate-600">
            <span className="text-slate-400">{t('Login prompt preview:', 'Aperçu de l’invite de connexion :')}</span>{' '}
            <span className="font-semibold text-slate-900">
              {user.username || 'user'}@{user.hostname || 'hostname'}
            </span>
            <span className="text-slate-400">:~$</span>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Callout tone="info" title={t('Why not root?', 'Pourquoi pas root ?')}>
              {t('The', 'L’utilisateur')} <code>root</code>{' '}
              {t(
                'user can do anything, including delete the whole system. Daily work with root makes one typo or one malicious web page very dangerous. A normal user runs a single command with administrator rights through',
                'peut tout faire, y compris supprimer tout le système. Travailler tous les jours avec root rend une faute de frappe ou une page web malveillante très dangereuse. Un utilisateur normal lance une seule commande avec les droits d’administration via',
              )}{' '}
              <code>sudo</code> {t('after typing the password.', 'après avoir saisi son mot de passe.')}
            </Callout>
            <Callout tone="tip" title={t('A good password', 'Un bon mot de passe')}>
              {t(
                'Use a long passphrase or a mix of upper and lower case letters, digits and symbols. Never reuse your university password. The exported Ansible playbook never stores the password: it asks for it when the playbook runs.',
                'Utilisez une longue phrase secrète ou un mélange de lettres majuscules et minuscules, de chiffres et de symboles. Ne réutilisez jamais le mot de passe de votre université. Le playbook Ansible exporté ne stocke jamais le mot de passe : il le demande au moment de son exécution.',
              )}
            </Callout>
          </div>

          <LearnMore label={t('More: user name and host name rules', 'Plus : règles pour le nom d’utilisateur et le nom d’hôte')}>
            <Callout tone="info" title={t('User name rules', 'Règles du nom d’utilisateur')}>
              {t(
                'Linux user names are case-sensitive and normally lowercase. They cannot contain spaces or the',
                'Les noms d’utilisateur Linux sont sensibles à la casse et s’écrivent normalement en minuscules. Ils ne peuvent pas contenir d’espaces ni le symbole',
              )}{' '}
              <code>@</code>{' '}
              {t(
                'symbol. Many tools (mail, SSH, home folder paths) expect a short name such as',
                '. Beaucoup d’outils (courrier, SSH, chemins du dossier personnel) attendent un nom court comme',
              )}{' '}
              <code>student</code>, <code>ana</code> {t('or', 'ou')} <code>lab1</code>.
            </Callout>
            <Callout tone="info" title={t('Host name rules', 'Règles du nom d’hôte')}>
              {t(
                'The host name identifies the machine on the network and appears in the shell prompt. It may contain lowercase letters, digits and dashes only, and must not start or end with a dash.',
                'Le nom d’hôte identifie la machine sur le réseau et apparaît dans l’invite du shell. Il ne peut contenir que des lettres minuscules, des chiffres et des tirets, et ne doit ni commencer ni finir par un tiret.',
              )}
            </Callout>
          </LearnMore>
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('user', lang)}
        target="username"
        title={t('Create your user', 'Créez votre utilisateur')}
        text={t(
          'Type your name, the computer name and the user name. Choose a password and type it again to confirm. You need them at the login screen.',
          'Saisissez votre nom, le nom de l’ordinateur et le nom d’utilisateur. Choisissez un mot de passe et saisissez-le à nouveau pour le confirmer. Vous en avez besoin sur l’écran de connexion.',
        )}
      />
    </>
  )
}
