
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import ProductCard from "../components/ProductCard";
import api from "../services/api";

const collections = [
  {
    name: "Rings",
    description: "A symbol of forever",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700",
  },
  {
    name: "Necklaces",
    description: "Elegance around your neck",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700",
  },
  {
    name: "Earrings",
    description: "Beauty in every detail",
    image:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=700",
  },
  {
    name: "Bracelets",
    description: "Grace on your wrist",
    image:
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=700",
  },
];

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch featured products from backend
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products", {
          params: {
            featured: true,
            limit: 20,
            sort: "newest",
          },
        });

        if (isMounted) {
          const formattedProducts = response.data.products.map(
            (product) => ({
              id: product._id,
              name: product.name,
              category: product.category,
              price: product.price,
              stock: product.stock,
              badge: product.isFeatured ? "Featured" : "",
              image:
                product.images?.[0]?.url ||
                "https://placehold.co/600x600?text=JewelCraft",
            })
          );

          setProducts(formattedProducts);
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load products. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="w-full overflow-hidden">

      {/* Hero Section */}
      <section className="relative min-h-[620px] lg:min-h-[690px] flex items-center overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1800"
          alt="Luxury jewellery collection"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/35" />

        <div className="relative z-10 site-container w-full px-6 lg:px-12 py-24">
          <div className="max-w-xl text-white">
            <p className="text-xs tracking-[0.35em] uppercase mb-6 text-[#E7C994]">
              Timeless Beauty • Modern Luxury
            </p>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-tight">
              Elegance That
              <br />
              Speaks <span className="italic text-[#E7C994]">You.</span>
            </h1>

            <p className="mt-7 text-sm sm:text-base text-white/85 leading-8 max-w-md">
              Discover jewellery that celebrates your individuality.
              Explore timeless designs or create something uniquely yours.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">
              <a
                href="#products"
                className="bg-[#B18B53] hover:bg-[#967342] text-white px-8 py-4 text-xs tracking-widest uppercase transition"
              >
                Explore Collection
                <ArrowRight className="inline ml-3" size={16} />
              </a>

              <Link
                to="/custom-requests"
                className="border border-white text-white hover:bg-white hover:text-[#40372C] px-8 py-4 text-xs tracking-widest uppercase transition"
              >
                Design Your Own
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Strip */}
      <section className="bg-[#F0E9DC] py-8 px-5">
        <div className="site-container grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div>
            <h3 className="font-serif text-lg text-[#705A39]">
              Timeless Craftsmanship
            </h3>
            <p className="text-xs text-[#887C6A] mt-2">
              Beautifully designed jewellery
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg text-[#705A39]">
              Made For You
            </h3>
            <p className="text-xs text-[#887C6A] mt-2">
              Personalised jewellery designs
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg text-[#705A39]">
              Secure Shopping
            </h3>
            <p className="text-xs text-[#887C6C] mt-2">
              A seamless shopping experience
            </p>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section
        id="collections"
        className="site-container px-5 lg:px-10 py-24"
      >
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.3em] uppercase text-[#A78651]">
            Discover Your Style
          </p>

          <h2 className="font-serif text-4xl sm:text-5xl text-[#40372C] mt-4">
            Explore Our Collections
          </h2>

          <p className="text-sm text-[#827768] mt-4">
            Find the perfect piece for every moment.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7">
          {collections.map((collection) => (
            <a
              href="#products"
              key={collection.name}
              className="group text-center"
            >
              <div className="aspect-[4/5] overflow-hidden bg-[#EFE8DC]">
                <img
                  src={collection.image}
                  alt={collection.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />
              </div>

              <h3 className="font-serif text-xl text-[#40372C] mt-5">
                {collection.name}
              </h3>

              <p className="text-xs text-[#887C6A] mt-2">
                {collection.description}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section
        id="products"
        className="bg-[#F2EDE4] py-24"
      >
        <div className="site-container px-5 lg:px-10">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-5 mb-12">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase text-[#A78651]">
                Handpicked For You
              </p>

              <h2 className="font-serif text-4xl text-[#40372C] mt-3">
                Featured Pieces
              </h2>
            </div>

            <a
              href="#products"
              className="text-xs tracking-widest uppercase text-[#8C6D3D] border-b border-[#A78651] pb-2"
            >
              View All Products →
            </a>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="aspect-[4/5] bg-[#E3DCCE]" />
                  <div className="h-4 bg-[#E3DCCE] mt-4 rounded w-3/4" />
                  <div className="h-4 bg-[#E3DCCE] mt-3 rounded w-1/2" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="text-center py-12">
              <p className="text-red-700 text-sm">{error}</p>

              <button
                onClick={() => window.location.reload()}
                className="mt-5 bg-[#B18B53] text-white px-6 py-3 text-xs uppercase tracking-widest"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Products */}
          {!loading && !error && products.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && products.length === 0 && (
            <div className="text-center py-16">
              <p className="font-serif text-2xl text-[#40372C]">
                No featured products yet.
              </p>

              <p className="text-sm text-[#827768] mt-3">
                Check back soon for our latest jewellery collections.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Custom Design Banner */}
      <section
        id="custom-design"
        className="relative min-h-[440px] flex items-center overflow-hidden"
      >
        <img
          src="https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=1600"
          alt="Custom jewellery design"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-[#2D241C]/60" />

        <div className="relative z-10 site-container px-6 lg:px-12 py-20 text-white w-full">
          <Sparkles className="text-[#E7C994] mb-6" size={30} />

          <p className="text-xs tracking-[0.3em] uppercase text-[#E7C994]">
            Your Imagination, Our Craft
          </p>

          <h2 className="font-serif text-4xl sm:text-6xl mt-5 max-w-2xl leading-tight">
            Create Jewellery That Is Uniquely Yours.
          </h2>

          <p className="text-sm text-white/80 mt-6 max-w-lg leading-7">
            Choose your favourite metal, gemstone and design style.
            Bring your dream jewellery to life.
          </p>

          {/* WORKING START DESIGNING BUTTON */}
          <Link
            to="/custom-requests"
            className="inline-flex items-center mt-9 bg-[#B18B53] hover:bg-[#967342] px-8 py-4 text-xs tracking-widest uppercase transition text-white"
          >
            Start Designing
            <ArrowRight className="inline ml-3" size={16} />
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="w-full bg-[#FAF8F4] py-20"
      >
        <div className="w-full flex justify-center">
          <div className="w-full px-5 flex flex-col items-center text-center">
            <p className="text-xs tracking-[0.35em] text-[#B58B50] uppercase mb-4">
              The JewelCraft Story
            </p>

            <h2 className="w-full font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight text-[#33271D] mb-6 text-center">
              More Than Jewellery, It's Your Story.
            </h2>

            <p className="w-full max-w-3xl mx-auto text-sm sm:text-base leading-8 text-[#8A7968] text-center">
              At JewelCraft, we believe jewellery should be as unique as the person
              wearing it. Our vision is to combine timeless elegance with personal
              creativity, allowing everyone to discover or design jewellery that
              truly represents them.
            </p>
          </div>
        </div>
      </section>

    </main>
  );
}

export default Home;
