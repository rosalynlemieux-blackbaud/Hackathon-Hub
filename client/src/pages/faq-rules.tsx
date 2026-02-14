import { useHackathon } from "@/hooks/use-hackathon";
import { motion } from "framer-motion";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { HelpCircle, ScrollText, BookOpen, FileText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

export default function FaqRulesPage() {
  const { hackathon, isLoading } = useHackathon();

  const faqItems = hackathon?.faq as { question: string; answer: string }[] | undefined;
  const rulesMarkdown = hackathon?.rules as string | undefined;
  const termsText = hackathon?.terms as string | undefined;

  const renderedRules = rulesMarkdown ? DOMPurify.sanitize(marked.parse(rulesMarkdown) as string) : "";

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
          <Skeleton className="h-10 w-48 mb-8" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 mb-4 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen" data-testid="faq-rules-page">
      <section className="relative overflow-hidden bg-gradient-primary py-20 sm:py-28">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="container relative z-10 mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <BookOpen className="h-10 w-10 text-blue-200" />
              <h1
                className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl font-display"
                data-testid="text-faq-rules-title"
              >
                FAQ & Rules
              </h1>
            </div>
            <p className="text-lg leading-8 text-blue-100 max-w-2xl mx-auto" data-testid="text-faq-rules-subtitle">
              Everything you need to know about participating in the hackathon.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-background flex-1">
        <div className="container mx-auto px-4 max-w-3xl">
          <Tabs defaultValue="faq" data-testid="tabs-faq-rules">
            <TabsList className="mb-8" data-testid="tabs-list">
              <TabsTrigger value="faq" data-testid="tab-faq">
                <HelpCircle className="h-4 w-4 mr-2" />
                FAQ
              </TabsTrigger>
              <TabsTrigger value="rules" data-testid="tab-rules">
                <ScrollText className="h-4 w-4 mr-2" />
                Rules
              </TabsTrigger>
              <TabsTrigger value="terms" data-testid="tab-terms">
                <FileText className="h-4 w-4 mr-2" />
                Terms
              </TabsTrigger>
            </TabsList>

            <TabsContent value="faq">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {faqItems && faqItems.length > 0 ? (
                  <Accordion type="single" collapsible className="w-full" data-testid="accordion-faq">
                    {faqItems.map((item, index) => (
                      <AccordionItem key={index} value={`faq-${index}`} data-testid={`accordion-item-${index}`}>
                        <AccordionTrigger
                          className="text-left"
                          data-testid={`accordion-trigger-${index}`}
                        >
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent data-testid={`accordion-content-${index}`}>
                          <p className="text-muted-foreground">{item.answer}</p>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <Card data-testid="faq-empty-state">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                        <HelpCircle className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">No FAQ Available</h3>
                      <p className="text-muted-foreground max-w-sm">
                        Frequently asked questions haven't been added yet. Check back later for updates.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            </TabsContent>

            <TabsContent value="rules">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {rulesMarkdown ? (
                  <Card data-testid="rules-content">
                    <CardContent className="pt-6">
                      <div
                        className="prose prose-sm dark:prose-invert max-w-none"
                        data-testid="text-rules-body"
                        dangerouslySetInnerHTML={{ __html: renderedRules as string }}
                      />
                    </CardContent>
                  </Card>
                ) : (
                  <Card data-testid="rules-empty-state">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                        <ScrollText className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">No Rules Published</h3>
                      <p className="text-muted-foreground max-w-sm">
                        The hackathon rules haven't been published yet. Check back later for the official guidelines.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            </TabsContent>

            <TabsContent value="terms">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {termsText ? (
                  <Card data-testid="terms-content">
                    <CardContent className="pt-6">
                      <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap" data-testid="text-terms-body">
                        {termsText}
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card data-testid="terms-empty-state">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                        <FileText className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">No Terms Published</h3>
                      <p className="text-muted-foreground max-w-sm">
                        Terms and conditions haven't been published yet. Check back later.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
}
