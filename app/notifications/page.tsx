"use client"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { NotificationsModule } from "@/components/notifications/notifications-module"

export default function NotificationsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-12 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Notifications et Alertes
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Configurez vos preferences de notification pour recevoir
                vos resultats par SMS ou email des leur publication.
              </p>
            </div>
            <NotificationsModule />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
