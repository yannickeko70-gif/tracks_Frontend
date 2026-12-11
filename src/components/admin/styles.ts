// Classes Tailwind partagées par les formulaires d'administration
export const classeChamp = (enErreur: boolean) =>
  `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-500 ${
    enErreur
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
      : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
  }`

export const classeBoutonModifier =
  'rounded-md border border-amber-300 px-3 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50'

export const classeBoutonSupprimer =
  'rounded-md border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50'
