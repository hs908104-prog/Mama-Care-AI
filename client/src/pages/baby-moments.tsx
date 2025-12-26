import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Heart, Baby, BookHeart } from "lucide-react";

import baby1 from "@assets/stock_images/cute_smiling_baby,_n_76f8db47.jpg";
import baby2 from "@assets/stock_images/cute_smiling_baby,_n_fa770765.jpg";
import baby3 from "@assets/stock_images/cute_smiling_baby,_n_6b1c788c.jpg";
import baby4 from "@assets/stock_images/cute_smiling_baby,_n_a07f5bb2.jpg";
import baby5 from "@assets/stock_images/cute_smiling_baby,_n_7c97eb73.jpg";
import baby6 from "@assets/stock_images/cute_smiling_baby,_n_ea745f67.jpg";

const stories = [
  {
    title: "The Miracle Heartbeat",
    content: "One mother described it as feeling like a miracle—the sensation of life growing inside and the unexplainable joy of hearing that first rapid heartbeat for the first time.",
    icon: Heart
  },
  {
    title: "The Anniversary Baby",
    content: "A mother nearing her due date went for a routine check-up on her second wedding anniversary. Within hours, her bundle of joy arrived—turning their anniversary into a double celebration forever.",
    icon: Baby
  },
  {
    title: "The Baby Brownies Wisdom",
    content: "A midwife shared beautiful advice: 'Think of babies as brownies'—you don't want to take them out too soon or they'll be too gooey. Letting them bake just a little longer makes the happiest babies!",
    icon: BookHeart
  },
  {
    title: "Instant Connection",
    content: "The moment she found out she was pregnant, one mother felt her motherly instinct immediately awaken. She found that life got a new definition—everything meant so much more knowing she was carrying a child.",
    icon: Heart
  }
];

const photos = [baby1, baby2, baby3, baby4, baby5, baby6];

export default function BabyMoments() {
  return (
    <div className="p-4 space-y-8 max-w-5xl mx-auto pb-20">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-pink-600 font-display">Baby Moments</h1>
        <p className="text-muted-foreground">Heartwarming stories and cute photos to brighten your journey.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Stories Section */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-pink-700 flex items-center gap-2">
            <BookHeart className="h-6 w-6" /> Heartwarming Stories
          </h2>
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-4">
              {stories.map((story, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="border-pink-100 bg-pink-50/30 hover:bg-pink-50 transition-colors">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-pink-800">
                        <story.icon className="h-4 w-4" /> {story.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700 leading-relaxed">{story.content}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Photos Gallery */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-pink-700 flex items-center gap-2">
            <Baby className="h-6 w-6" /> Cute Baby Gallery
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {photos.map((photo, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="relative aspect-square rounded-2xl overflow-hidden shadow-sm border-4 border-white"
              >
                <img
                  src={photo}
                  alt={`Cute baby ${idx + 1}`}
                  className="object-cover w-full h-full"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
