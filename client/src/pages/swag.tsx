import { useHackathon } from "@/hooks/use-hackathon";
import { motion } from "framer-motion";
import DOMPurify from "dompurify";
import { Gift } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SwagPage() {
  const { hackathon, isLoading } = useHackathon();

  const swagInfo = hackathon?.swagInfo as string | undefined;
  const renderedSwag = swagInfo ? DOMPurify.sanitize(swagInfo) : "";

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <section className="relative overflow-hidden bg-gradient-primary py-20 sm:py-28">
          <div className="container mx-auto px-4 text-center">
            <Skeleton className="h-12 w-64 mx-auto mb-4 bg-white/20" />
            <Skeleton className="h-6 w-96 mx-auto bg-white/20" />
          </div>
        </section>
        <div className="container mx-auto px-4 py-16 max-w-3xl">
          <Skeleton className="h-48 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen" data-testid="swag-page">
      <section className="relative overflow-hidden bg-gradient-primary py-20 sm:py-28">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="container relative z-10 mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <Gift className="h-10 w-10 text-blue-200" />
              <h1
                className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl font-display"
                data-testid="text-swag-title"
              >
                Swag & Prizes
              </h1>
            </div>
            <p className="text-lg leading-8 text-blue-100 max-w-2xl mx-auto" data-testid="text-swag-subtitle">
              Check out the awesome swag and prizes up for grabs at this hackathon.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-background flex-1">
        <div className="container mx-auto px-4 max-w-3xl">
          {renderedSwag ? (
            <Card data-testid="swag-content">
              <CardContent className="pt-6">
                <div
                  className="prose prose-sm dark:prose-invert max-w-none"
                  data-testid="text-swag-body"
                  dangerouslySetInnerHTML={{ __html: renderedSwag }}
                />
              </CardContent>
            </Card>
          ) : (
            <Card data-testid="swag-empty-state">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                  <Gift className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Swag Details Coming Soon</h3>
                <p className="text-muted-foreground max-w-sm">
                  Swag and prize information hasn't been announced yet. Check back later for exciting updates!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
