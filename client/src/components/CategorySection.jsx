
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const categories = [
  {
    name: "Processors",
    description: "Power your next build",
    value: "CPU",
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=900",
  },
  {
    name: "Graphics Cards",
    description: "Experience powerful graphics",
    value: "GPU",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=900",
  },
  {
    name: "Motherboards",
    description: "The foundation of your PC",
    value: "Motherboard",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",
  },
  {
    name: "RAM",
    description: "Speed up your performance",
    value: "RAM",
    image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=900",
  },
  {
    name: "Storage",
    description: "More space, faster loading",
    value: "Storage",
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=900",
  },
  {
    name: "Power Supplies",
    description: "Reliable power for your build",
    value: "Power Supply",
    image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=900",
  },
  {
    name: "PC Cabinets",
    description: "Build with your style",
    value: "Cabinet",
    image: "https://images.unsplash.com/photo-1587202372616-b43abea06c2a?w=900",
  },
  {
    name: "CPU Coolers",
    description: "Keep your system cool",
    value: "Cooler",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=900",
  },
  {
    name: "Gaming Monitors",
    description: "Experience stunning visuals",
    value: "Monitor",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=900",
  },
  {
    name: "Gaming Keyboards",
    description: "Precision in every keystroke",
    value: "Keyboard",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900",
  },
  {
    name: "Gaming Mice",
    description: "Fast and accurate control",
    value: "Mouse",
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=900",
  },
  {
    name: "Gaming Headsets",
    description: "Immerse yourself in the game",
    value: "Headset",
    image: "https://images.unsplash.com/photo-1599669454699-248893623440?w=900",
  },
  {
    name: "Gaming Consoles",
    description: "Explore next-gen gaming",
    value: "Console",
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=900",
  },
  {
    name: "Controllers",
    description: "Take control of every game",
    value: "Controller",
    image: "https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=900",
  },
  {
    name: "Gaming Speakers",
    description: "Hear every detail",
    value: "Speaker",
    image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=900",
  },
  {
    name: "Streaming Gear",
    description: "Create your gaming setup",
    value: "Streaming Gear",
    image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=900",
  },
];

function CategorySection() {
  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">
          <div>
            <p className="text-blue-500 text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Explore NEXCORE
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Shop by Category
            </h2>

            <p className="text-gray-400 mt-3 max-w-xl leading-relaxed">
              Discover PC components, gaming peripherals, consoles
              and accessories for your ultimate gaming setup.
            </p>
          </div>

          <Link
            to="/catalogue"
            className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 font-medium transition-colors duration-300 shrink-0"
          >
            View All Products
            <ArrowUpRight size={18} />
          </Link>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {categories.map((category) => (
            <Link
              key={category.value}
              to={`/catalogue?category=${encodeURIComponent(category.value)}`}
              className="group relative h-64 overflow-hidden rounded-2xl border border-[#263244] bg-[#111827] transition-all duration-300 hover:border-blue-500/70 hover:-translate-y-1"
            >
              {/* Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{
                  backgroundImage: `url("${category.image}")`,
                }}
              />

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#080B12] via-[#080B12]/55 to-transparent" />

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-blue-500/0 transition-colors duration-300 group-hover:bg-blue-500/10" />

              {/* Content */}
              <div className="absolute inset-0 flex items-end justify-between gap-3 p-5">
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors duration-300">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-sm text-gray-300">
                    {category.description}
                  </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-400/50 bg-[#080B12]/70 text-white transition-all duration-300 group-hover:bg-blue-500 group-hover:border-blue-500 group-hover:translate-x-1">
                  <ArrowUpRight size={20} />
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}

export default CategorySection;
