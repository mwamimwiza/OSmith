import { useMemo, useState, type FormEvent } from 'react'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { Guide } from '../vbox/Guide'
import { VmSession } from '../vbox/Session'

export function LoginStep() {
  const form = useStore((s) => s.form)
  const user = form.user
  const login = useStore((s) => s.login)
  const setStep = useStore((s) => s.setStep)
  const { lang, t } = useT()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showHint, setShowHint] = useState(false)

  const initials = (user.username || 'user').slice(0, 2).toUpperCase()
  const locale = lang === 'fr' ? 'fr-FR' : undefined
  const dateLabel = useMemo(
    () =>
      new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }) +
      ' · ' +
      new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
    [locale],
  )

  function submit(e: FormEvent) {
    e.preventDefault()
    if (password.length > 0 && password === user.password) {
      setError('')
      login()
      setStep('desktop')
    } else {
      setError(t('Incorrect password. Try again.', 'Mot de passe incorrect. Réessayez.'))
    }
  }

  return (
    <>
      <VmSession showIso={false}>
        <div className="relative flex min-h-[540px] flex-col overflow-hidden bg-gradient-to-br from-[#1f2430] via-[#161a24] to-[#241a2a] text-white">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-rose-500/10 blur-3xl" />

          <div className="relative px-4 py-3 text-center text-[12.5px] text-slate-300">{dateLabel}</div>

          <div className="relative mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-4 pb-10 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-slate-300 to-slate-500 text-2xl font-bold text-slate-800">
              {initials}
            </div>
            <h1 className="mt-3 text-[18px] font-semibold">{user.username}</h1>

            <form onSubmit={submit} className="mt-4 w-full text-left">
              <label htmlFor="login-password" className="text-[12px] font-medium text-slate-300">
                {t('Password', 'Mot de passe')}
              </label>
              <input
                id="login-password"
                data-guide="login-password"
                type="password"
                autoFocus
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError('')
                }}
                className="mt-1 w-full rounded-md border border-white/20 bg-white/10 px-3 py-2.5 text-[13px] text-white placeholder-slate-400 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-400/40"
                placeholder={t('Enter your password', 'Saisissez votre mot de passe')}
                autoComplete="current-password"
              />
              {error ? (
                <p className="mt-2 text-[12px] text-rose-300" role="alert">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                className="mt-4 w-full rounded-md bg-[#E95420] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              >
                {t('Sign in', 'Se connecter')}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="mt-3 text-[12px] text-slate-400 underline underline-offset-2 transition hover:text-slate-200"
            >
              {showHint
                ? t('Hide password hint', 'Masquer l’indication')
                : t('Forgot the password? Show hint', 'Mot de passe oublié ? Afficher l’indication')}
            </button>
            {showHint ? (
              <p className="mt-2 rounded-md bg-white/10 px-3 py-2 font-mono text-[12px] text-slate-200">
                {t('Password from the User account step:', 'Mot de passe de l’étape Compte utilisateur :')} {user.password}
              </p>
            ) : null}

            <p className="mt-5 text-[11px] leading-relaxed text-slate-500">
              {t(
                'On a real system you type the password at this sign-in screen. Linux never shows the password while you type it.',
                'Sur un vrai système, vous saisissez le mot de passe sur cet écran de connexion. Linux n’affiche jamais le mot de passe pendant la saisie.',
              )}
            </p>
          </div>
        </div>
      </VmSession>
      <Guide
        step={guideStep('login', lang)}
        target="login-password"
        title={t('Sign in to the new system', 'Connectez-vous au nouveau système')}
        text={t(
          'Type the password from the User account step, then press Sign in. Use the hint link if you forgot it.',
          'Saisissez le mot de passe de l’étape Compte utilisateur, puis cliquez sur Se connecter. Utilisez le lien d’indication si vous l’avez oublié.',
        )}
      />
    </>
  )
}
