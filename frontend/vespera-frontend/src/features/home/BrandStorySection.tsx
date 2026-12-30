import { SafeImage } from '../../components/SafeImage';

export function BrandStorySection() {
  return (
    <section id="brand-story" className="py-20 sm:py-28 border-t border-[#DFD7C8]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden bg-[#232220] text-[#F7F4EE]">
          {/* Image Column */}
          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#DFD7C8] overflow-hidden">
            <SafeImage
              src="/images/brand-story.jpg"
              alt="Sunlit Vespera studio shelving with ceramics, linen, and warm timber"
              fallbackLabel="Vespera Studio"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Editorial Narrative Column */}
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#DFD7C8]">
              04 / The Vespera Philosophy
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-normal leading-[1.1] text-[#F7F4EE]">
              Made slowly to outlast the season.
            </h2>

            <div className="space-y-4 text-sm sm:text-base text-[#DFD7C8]/90 leading-relaxed font-light">
              <p>
                Vespera was founded on a quiet conviction: the objects we handle every morning
                should carry weight, restraint, and permanence. We partner directly with small
                pottery kilns, flax weavers, and stone workshops across India, Japan, and Europe.
              </p>
              <p>
                Each vessel is left unhurried in its finish—retaining subtle throwing rings, raw
                mineral flecks, and natural wood grain that soften gracefully with decades of use.
              </p>
            </div>

            <div className="pt-4 border-t border-[#F7F4EE]/15 grid grid-cols-3 gap-4">
              <div>
                <p className="font-serif text-2xl text-[#F7F4EE]">14</p>
                <p className="text-[11px] tracking-[0.12em] uppercase text-[#DFD7C8]/80">
                  Partner Studios
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#F7F4EE]">100%</p>
                <p className="text-[11px] tracking-[0.12em] uppercase text-[#DFD7C8]/80">
                  Natural Materials
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#F7F4EE]">Small</p>
                <p className="text-[11px] tracking-[0.12em] uppercase text-[#DFD7C8]/80">
                  Batch Firing
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
