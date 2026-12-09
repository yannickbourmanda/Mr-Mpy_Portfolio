import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { PLATFORM_CONFIG } from '../../config/platform';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Briefcase, FileText, MessageSquare, Database, Activity, Plus, Edit, Trash2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { subscribeToActivities, Activity as ActivityType } from '../../services/activityService';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'react-router-dom';

const getActionIcon = (action: string) => {
  switch (action) {
    case 'CREATE': return <Plus size={14} className="text-emerald-500" />;
    case 'UPDATE': return <Edit size={14} className="text-blue-500" />;
    case 'DELETE': return <Trash2 size={14} className="text-red-500" />;
    default: return <Activity size={14} className="text-slate-500" />;
  }
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    articles: 0,
    publications: 0,
    unreadMessages: 0
  });
  const [activities, setActivities] = useState<ActivityType[]>([]);

  useEffect(() => {
    const qProjects = query(collection(db, 'projects'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubProjects = onSnapshot(qProjects, (snapshot) => {
      setStats(prev => ({ ...prev, projects: snapshot.size }));
    });

    const qArticles = query(collection(db, 'articles'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubArticles = onSnapshot(qArticles, (snapshot) => {
      setStats(prev => ({ ...prev, articles: snapshot.size }));
    });

    const qPublications = query(collection(db, 'publications'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubPublications = onSnapshot(qPublications, (snapshot) => {
      setStats(prev => ({ ...prev, publications: snapshot.size }));
    });

    const qMessages = query(
      collection(db, 'contact_messages'),
      where('platformId', '==', PLATFORM_CONFIG.id),
    );
    const unsubMessages = onSnapshot(qMessages, (snapshot) => {
      let unreadCount = 0;
      snapshot.forEach(doc => {
        if (doc.data().isRead === false || doc.data().read === false) {
          unreadCount++;
        }
      });
      setStats(prev => ({ ...prev, unreadMessages: unreadCount }));
    }, (error) => {
      console.error("Error fetching messages for dashboard:", error);
    });

    return () => {
      unsubProjects();
      unsubArticles();
      unsubPublications();
      unsubMessages();
    };
  }, []);

  useEffect(() => {
    const unsubActivities = subscribeToActivities((data) => {
      setActivities(data.slice(0, 5));
    }, 5);

    return () => unsubActivities();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-navy-dark dark:text-white">Tableau de bord</h1>
          <p className="text-slate-500 dark:text-white/60">Bienvenue dans l'espace d'administration de {PLATFORM_CONFIG.name}.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="bg-white dark:bg-navy-light border-slate-200 dark:border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Briefcase className="w-24 h-24" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-white/70">
              Projets publiés
            </CardTitle>
            <Briefcase className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-navy-dark dark:text-white">{stats.projects}</div>
            <p className="text-xs text-slate-500 mt-1">dans le portfolio</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-navy-light border-slate-200 dark:border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <FileText className="w-24 h-24" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-white/70">
              Articles de blog
            </CardTitle>
            <FileText className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-navy-dark dark:text-white">{stats.articles}</div>
            <p className="text-xs text-slate-500 mt-1">en ligne</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-navy-light border-slate-200 dark:border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <FileText className="w-24 h-24" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-white/70">
              Publications
            </CardTitle>
            <FileText className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-navy-dark dark:text-white">{stats.publications}</div>
            <p className="text-xs text-slate-500 mt-1">services</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-navy-light border-slate-200 dark:border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <MessageSquare className="w-24 h-24" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-white/70">
              Messages non lus
            </CardTitle>
            <MessageSquare className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-navy-dark dark:text-white">{stats.unreadMessages}</div>
            <p className="text-xs text-slate-500 mt-1">en attente de lecture</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 mt-8">
        {/* TEXT ACTIVITIES */}
        <Card className="bg-white dark:bg-navy-light border-slate-200 dark:border-white/10 h-full flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl text-navy-dark dark:text-white flex items-center gap-2">
                <Activity className="h-5 w-5 text-gold" />
                Dernières Activités
              </CardTitle>
              <CardDescription className="mt-1">Modifications récentes sur le site</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div className="space-y-4 flex-1">
              {activities.length === 0 ? (
                <div className="text-center text-slate-500 py-8">Aucune activité récente.</div>
              ) : (
                activities.map(activity => (
                  <div key={activity.id} className="flex items-start gap-4 text-sm pb-4 border-b border-slate-100 dark:border-white/5 last:border-0 last:pb-0">
                    <div className="bg-slate-100 dark:bg-black/20 p-2 rounded-full mt-0.5">
                      {getActionIcon(activity.action)}
                    </div>
                    <div>
                      <p className="text-navy-dark dark:text-white">
                        {activity.resourceType === 'PROJECT' ? 'Le projet' : activity.resourceType === 'ARTICLE' ? "L'article" : 'La ressource'}{' '}
                        <span className="font-semibold">"{activity.resourceName}"</span> a été{' '}
                        {activity.action === 'CREATE' ? 'ajouté' : activity.action === 'UPDATE' ? 'modifié' : 'supprimé'}.
                      </p>
                      <p className="text-xs text-slate-500 dark:text-white/40 mt-1">
                        {activity.timestamp?.toDate ? format(activity.timestamp.toDate(), "d MMM yyyy 'à' HH:mm:ss", { locale: fr }) : "A l'instant"}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/10">
              <Link to="/admin/activities" className="text-sm text-gold hover:text-gold-dark flex items-center gap-1 transition-colors">
                Voir tout l'historique <ArrowRight size={14} />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* GRAPH */}
        <Card className="bg-white dark:bg-navy-light border-slate-200 dark:border-white/10 h-full">
          <CardHeader>
            <CardTitle className="text-xl text-navy-dark dark:text-white">
              Trafic & Interactions
            </CardTitle>
            <CardDescription className="mt-1">Aucune source de données active</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-white/10 px-8 text-center">
              <Activity className="h-8 w-8 text-gold/60 mb-4" />
              <p className="text-sm font-medium text-navy-dark dark:text-white">Aucune donnée de trafic connectée</p>
              <p className="text-xs text-slate-500 dark:text-white/50 mt-2 max-w-sm">
                Ajoutez un identifiant Google Analytics dans les paramètres pour afficher des statistiques réelles.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
