import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Landmark, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const options = [
  {
    title: "Central Government",
    description: "Defence, Banking, Railways, UPSC, SSC, PSUs and more",
    icon: Landmark,
    to: "/categories/central",
    gradient: "gradient-hero",
  },
  {
    title: "State Government",
    description: "State PSC, Police, Teaching, Engineering and more",
    icon: MapPin,
    to: "/state/select",
    gradient: "gradient-accent",
  },
];

export default function GovernmentSelection() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-8">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Select Government</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="text-center mb-12">
          <h1 className="font-display text-3xl md:text-4xl font-bold">Select Government Type</h1>
          <p className="mt-2 text-muted-foreground text-lg">Choose the type of government jobs you're looking for</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {options.map((opt, i) => (
            <motion.div
              key={opt.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
            >
              <Link to={opt.to}>
                <Card className="group cursor-pointer border-2 border-border hover:border-accent transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1 overflow-hidden">
                  <div className={`${opt.gradient} p-8 flex items-center justify-center`}>
                    <opt.icon className="h-16 w-16 text-primary-foreground" />
                  </div>
                  <CardContent className="p-6 text-center">
                    <h2 className="font-display text-2xl font-bold group-hover:text-accent transition-colors">
                      {opt.title}
                    </h2>
                    <p className="mt-2 text-muted-foreground">{opt.description}</p>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
