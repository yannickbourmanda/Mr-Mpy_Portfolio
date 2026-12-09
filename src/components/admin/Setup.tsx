import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert } from 'lucide-react';

/**
 * Public self-registration is disabled on purpose.
 *
 * The previous implementation promoted the first registered account to
 * administrator. On a public deployment that lets any visitor take over
 * the CMS. Administrator accounts must now be created deliberately:
 *  1. create the Firebase Auth user (console or Admin SDK), then
 *  2. create `users/{uid}` with `role: "admin"` (console or Admin SDK).
 */
export default function AdminSetup() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy p-4 py-12">
      <Card className="w-full max-w-md bg-white dark:bg-navy-light text-navy-dark dark:text-white border-slate-200 dark:border-white/10">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto w-12 h-12 border border-gold/40 flex items-center justify-center text-gold">
            <ShieldAlert size={22} strokeWidth={1.5} />
          </div>
          <CardTitle className="text-2xl font-serif">Création de compte désactivée</CardTitle>
          <CardDescription className="dark:text-white/70 text-slate-500">
            L'inscription publique n'est pas disponible.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-slate-600 dark:text-white/60 leading-relaxed">
            Les comptes administrateurs sont créés manuellement par le propriétaire du site.
            Si vous avez besoin d'un accès, contactez l'administrateur.
          </p>
          <Link
            to="/admin/login"
            className="flex items-center justify-center w-full h-10 bg-gold hover:bg-gold-dark text-white text-sm font-medium transition-colors"
          >
            Retour à la connexion
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
