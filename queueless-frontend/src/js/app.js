import {
  exitAndNavigate,
  prefersReducedMotion,
  setMenuOpen,
} from "./ui/motion.js";

const app = document.querySelector("#app");

app.innerHTML = `
 <header class="glass-header bg-ivory border-b border-stone">
    <nav class="mx-auto max-w-7xl px-6 font-title">

        <!-- Main Header Row -->
        <div class="flex items-center justify-between py-5">

            <a href="/" class="flex justify-around items-center gap-3 text-2xl font-bold text-charcoal">
                <span class="text-terracotta">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                        aria-hidden="true" class="text-primary">
                        <rect x="3" y="4" width="18" height="3" fill="currentColor"></rect>
                        <rect x="3" y="10.5" width="12" height="3" fill="#252A27"></rect>
                        <rect x="3" y="17" width="18" height="3" fill="#252A27"></rect>
                    </svg>
                </span>
                <span class="font-headline text-title-xxlg text-on-surface">QueueLess</span>
            </a>

            <!-- Desktop Navigation -->
            <div class="hidden md:flex items-center gap-8">
                <a href="#how-it-works" class="text-charcoal">How it works</a>
                <a href="#for-businesses" class="text-charcoal">For businesses</a>
            </div>

            <!-- Desktop Authentication -->
            <div class="hidden md:flex items-center gap-5">

                <a href="/login/" id="auth-login-link" class="text-charcoal">
                    Log in
                </a>

                <a href="/signup/" id="auth-signup-link"
                    class="rounded-md bg-terracotta px-5 py-3 text-white">
                    Get started
                </a>

                <!-- Desktop User Menu -->
                <div id="auth-user-menu" class="hidden relative">

                    <button id="auth-user-menu-btn" type="button"
                        aria-expanded="false" aria-haspopup="true"
                        class="flex items-center gap-2 rounded-md border border-stone px-3 py-2 text-charcoal">
                        <span id="auth-user-initials"
                            class="flex h-7 w-7 items-center justify-center rounded-full bg-stone text-sm">
                            --
                        </span>
                        <span id="auth-user-name">User</span>
                        <span class="material-symbols-outlined text-[18px] chevron">
                            expand_more
                        </span>
                    </button>

                    <div id="auth-user-dropdown"
                        class="menu-pop absolute right-0 mt-2 w-48 rounded-md border border-stone bg-ivory py-1 shadow-lg z-50">

                        <a id="desktop-dashboard-link" href="/customer-dashboard/"
                            class="block px-4 py-2 text-charcoal hover:bg-stone">
                            Dashboard
                        </a>
                        <a id="desktop-businesses-link" href="/businesses/"
                            class="hidden block px-4 py-2 text-charcoal hover:bg-stone">
                            <span data-design-text-token="label-lg">Find a Business</span>
                        </a>
                        <a id="desktop-profile-link" href="#" role="menuitem"
                                class="hidden block px-4 py-2 text-charcoal hover:bg-stone">
                                My Profile
                        </a>
                        <div class="my-1 border-t border-stone"></div>

                        <button id="auth-logout-btn" type="button"
                            class="w-full px-4 py-2 text-left text-charcoal hover:bg-stone">
                            Log out
                        </button>
                    </div>
                </div>
            </div>

            <!-- Mobile Menu Button -->
            <button id="mobile-nav-toggle" type="button"
                aria-label="Toggle navigation menu"
                aria-expanded="false"
                class="md:hidden flex h-10 w-10 items-center justify-center rounded-md border border-stone text-charcoal">
                <span class="material-symbols-outlined">menu</span>
            </button>
        </div>

        <!-- Mobile Navigation -->
        <div id="mobile-nav" class="collapse md:hidden">
            <div class="collapse-inner">
                <div class="flex flex-col gap-4 border-t border-stone py-4">

                    <a href="#how-it-works" class="text-charcoal">
                        How it works
                    </a>

                    <a href="#for-businesses" class="text-charcoal">For businesses</a>

                    <a id="mobile-dashboard-link" href="/customer-dashboard/"
                        class="hidden text-charcoal">
                        Dashboard
                    </a>

                    <a id="mobile-businesses-link" href="/businesses/" class="hidden text-charcoal">
                        Find a Business
                    </a>

                    <a id="mobile-profile-link" href="#" class="hidden text-charcoal">
                        My Profile
                    </a>

                    <a href="/login/" id="mobile-login-link" class="text-charcoal">
                        Log in
                    </a>

                    <a href="/signup/" id="mobile-signup-link"
                        class="text-charcoal">
                        Get started
                    </a>

                    <button id="mobile-logout-btn" type="button"
                        class="hidden text-left text-charcoal">
                        Log out
                    </button>

                </div>
            </div>
        </div>

    </nav>
</header>


  <main class="page-enter">
    

<!-- Hero Section -->
<section class="hero-stage">
  <div class="hero-ambient" aria-hidden="true">
    <div class="hero-mesh"></div>
    <div class="hero-beam hero-beam--a"></div>
    <div class="hero-beam hero-beam--b"></div>
    <div class="hero-beam hero-beam--c"></div>
    <div class="hero-orb hero-orb--a"></div>
    <div class="hero-orb hero-orb--b"></div>
    <div class="hero-orb hero-orb--c"></div>
    <div class="hero-grid"></div>
    <svg class="hero-trails" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="qlTrail" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#A65D43" stop-opacity="0" />
          <stop offset="28%" stop-color="#A65D43" stop-opacity="0.65" />
          <stop offset="52%" stop-color="#C98A4B" stop-opacity="0.9" />
          <stop offset="74%" stop-color="#6F8474" stop-opacity="0.7" />
          <stop offset="100%" stop-color="#6F8474" stop-opacity="0" />
        </linearGradient>
        <filter id="qlTrailGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" result="blur1" />
          <feGaussianBlur stdDeviation="3.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#qlTrailGlow)">
        <path class="hero-trail hero-trail--1" d="M-100,140 C280,-40 720,780 1520,260" stroke="url(#qlTrail)" />
        <path class="hero-trail hero-trail--2" d="M-80,220 C320,20 700,820 1500,340" stroke="url(#qlTrail)" />
        <path class="hero-trail hero-trail--3" d="M-60,300 C360,80 680,860 1480,420" stroke="url(#qlTrail)" />
        <path class="hero-trail hero-trail--4" d="M-120,480 C400,180 640,920 1580,520" stroke="url(#qlTrail)" />
        <path class="hero-trail--core" d="M-90,210 C320,10 740,800 1520,280" />
      </g>
    </svg>
    <div class="hero-vignette"></div>
  </div>

  <div class="relative z-10 max-w-[1200px] mx-auto px-gutter-md md:px-gutter-xl pt-12 pb-section md:pt-20 md:pb-24">
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-12 items-start">

    <!-- Editorial Copy Column -->
    <div class="hero-copy lg:col-span-5 flex flex-col gap-gutter-lg pt-2">

      <span class="eyebrow-pill reveal">
        <span class="pulse-dot" aria-hidden="true"></span>
        Calm appointment requests
      </span>

      <h1 class="reveal font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
        Appointment requests, <span class="text-gradient-warm">without the uncertainty.</span>
      </h1>

      <p class="reveal font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
        QueueLess helps customers request appointments and track their status, while giving small businesses a simple way to manage incoming requests.
      </p>

      <div class="reveal flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
        <a
          href="/signup/"
          class="btn-glow inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-150 ease-state-change hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Get started
          <span class="material-symbols-outlined text-[18px] icon-shift" aria-hidden="true">arrow_forward</span>
        </a>

        <a
          href="#how-it-works"
          class="btn-soft inline-flex items-center justify-center bg-surface-container-low text-on-surface border border-outline-variant px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-150 ease-state-change hover:bg-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          How it works
        </a>
      </div>

      <div class="hero-trust reveal pt-gutter-md border-t border-outline-variant flex items-center gap-gutter-lg">
        <div class="flex flex-col">
          <span class="font-mono text-mono-sm text-on-surface">Customer</span>
          <span class="font-label text-label-sm text-on-surface-variant">Request appointments</span>
        </div>

        <div class="h-8 w-px bg-outline-variant" aria-hidden="true"></div>

        <div class="flex flex-col">
          <span class="font-mono text-mono-sm text-on-surface">Business</span>
          <span class="font-label text-label-sm text-on-surface-variant">Manage requests</span>
        </div>
      </div>
    </div>

    <!-- Appointment Status Ledger -->
    <div class="lg:col-span-7 min-w-0">
      <div class="hero-visual reveal" style="--reveal-delay: 180ms">
      <div class="ledger-card bg-surface-container-low border border-outline-variant rounded overflow-hidden">

        <!-- Ledger Header -->
        <div class="px-gutter-lg py-gutter-md border-b border-outline-variant bg-surface-container flex flex-wrap items-center justify-between gap-gutter-md">

          <div>
            <p class="font-title text-title-md text-on-surface">
              Example Business · Request Ledger
            </p>
            <p class="font-mono text-mono-sm text-on-surface-variant">
              Example appointment requests
            </p>
          </div>

          <!-- Filter Tabs -->
          <div
            role="tablist"
            aria-label="Filter appointment requests"
            class="filter-shell flex flex-wrap items-center gap-1 bg-surface border border-outline-variant rounded p-1 min-w-0"
          >
            <button type="button" role="tab" aria-selected="true" data-filter="all"
              class="filter-tab px-2.5 py-1 rounded-sm font-label text-label-sm bg-secondary text-on-secondary">
              All (5)
            </button>

            <button type="button" role="tab" aria-selected="false" data-filter="confirmed"
              class="filter-tab px-2.5 py-1 rounded-sm font-label text-label-sm text-on-surface-variant hover:text-on-surface">
              Confirmed
            </button>

            <button type="button" role="tab" aria-selected="false" data-filter="pending"
              class="filter-tab px-2.5 py-1 rounded-sm font-label text-label-sm text-on-surface-variant hover:text-on-surface">
              Pending
            </button>

            <button type="button" role="tab" aria-selected="false" data-filter="waitlisted"
              class="filter-tab px-2.5 py-1 rounded-sm font-label text-label-sm text-on-surface-variant hover:text-on-surface">
              Waitlisted
            </button>
          </div>
        </div>

        <!-- Table -->
        <div class="w-full overflow-x-auto">
          <table class="w-full min-w-[600px] text-left border-collapse">

            <thead>
              <tr class="border-b border-outline-variant bg-surface">
                <th scope="col" class="px-gutter-lg py-3 font-label text-label-sm text-on-surface-variant">Client</th>
                <th scope="col" class="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant">Service</th>
                <th scope="col" class="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant">Window</th>
                <th scope="col" class="px-gutter-lg py-3 font-label text-label-sm text-on-surface-variant text-right">Status</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-outline-variant">

              <tr data-status="confirmed" class="request-row hover:bg-surface-container transition-colors">
                <td class="px-gutter-lg py-4 font-body text-body-md text-on-surface">Clara Lindqvist</td>
                <td class="px-gutter-md py-4 font-body text-body-md text-on-surface-variant">Suit Fitting</td>
                <td class="px-gutter-md py-4 font-mono text-mono-sm text-on-surface-variant">Thu 14:00</td>
                <td class="px-gutter-lg py-4 text-right">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-status-confirmed-container text-on-status-confirmed-container border border-outline-variant font-label text-label-sm">
                    <span class="w-1.5 h-1.5 rounded-full bg-status-confirmed"></span>
                    Confirmed
                  </span>
                </td>
              </tr>

              <tr data-status="pending" class="request-row hover:bg-surface-container transition-colors">
                <td class="px-gutter-lg py-4 font-body text-body-md text-on-surface">Henrik Vestergaard</td>
                <td class="px-gutter-md py-4 font-body text-body-md text-on-surface-variant">Coat Alteration</td>
                <td class="px-gutter-md py-4 font-mono text-mono-sm text-on-surface-variant">Fri 10:30</td>
                <td class="px-gutter-lg py-4 text-right">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-status-pending-container text-on-status-pending-container border border-outline-variant font-label text-label-sm">
                    <span class="w-1.5 h-1.5 rounded-full bg-status-pending"></span>
                    Pending
                  </span>
                </td>
              </tr>

              <tr data-status="waitlisted" class="request-row hover:bg-surface-container transition-colors">
                <td class="px-gutter-lg py-4 font-body text-body-md text-on-surface">Maren Solberg</td>
                <td class="px-gutter-md py-4 font-body text-body-md text-on-surface-variant">Bridal Hemming</td>
                <td class="px-gutter-md py-4 font-mono text-mono-sm text-on-surface-variant">Sat 09:00–12:00</td>
                <td class="px-gutter-lg py-4 text-right">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-status-waitlisted-container text-on-status-waitlisted-container border border-outline-variant font-label text-label-sm">
                    <span class="w-1.5 h-1.5 rounded-full bg-status-waitlisted"></span>
                    Waitlisted
                  </span>
                </td>
              </tr>

              <tr data-status="confirmed" class="request-row hover:bg-surface-container transition-colors">
                <td class="px-gutter-lg py-4 font-body text-body-md text-on-surface">Lukas Meyer</td>
                <td class="px-gutter-md py-4 font-body text-body-md text-on-surface-variant">Trouser Taper</td>
                <td class="px-gutter-md py-4 font-mono text-mono-sm text-on-surface-variant">Mon 11:15</td>
                <td class="px-gutter-lg py-4 text-right">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-status-confirmed-container text-on-status-confirmed-container border border-outline-variant font-label text-label-sm">
                    <span class="w-1.5 h-1.5 rounded-full bg-status-confirmed"></span>
                    Confirmed
                  </span>
                </td>
              </tr>

              <tr data-status="pending" class="request-row hover:bg-surface-container transition-colors">
                <td class="px-gutter-lg py-4 font-body text-body-md text-on-surface">Nora Vermeulen</td>
                <td class="px-gutter-md py-4 font-body text-body-md text-on-surface-variant">Measurement Consult</td>
                <td class="px-gutter-md py-4 font-mono text-mono-sm text-on-surface-variant">Tue 16:00</td>
                <td class="px-gutter-lg py-4 text-right">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-status-pending-container text-on-status-pending-container border border-outline-variant font-label text-label-sm">
                    <span class="w-1.5 h-1.5 rounded-full bg-status-pending"></span>
                    Pending
                  </span>
                </td>
              </tr>

            </tbody>
          </table>
        </div>

        <!-- Ledger Footer -->
        <div class="px-gutter-lg py-3 border-t border-outline-variant bg-surface flex flex-wrap items-center justify-between gap-gutter-md">
          <span class="font-label text-label-sm text-on-surface-variant">
            Example data — not connected to a live account
          </span>
          <span class="font-mono text-mono-sm text-on-surface-variant">
            Sample ledger
          </span>
        </div>

      </div>
    </div>
    </div>

  </div>
  </div>
</section>



    
<!-- Three-Step How It Works Section -->
<section id="how-it-works" class="warm-band border-t border-outline-variant">
  <div class="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-xl py-section md:py-24">

    <div class="max-w-2xl mb-12 flex flex-col gap-3 reveal">
      <span class="section-eyebrow">How it works</span>
      <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
        Three simple steps from request to appointment.
      </h2>
    </div>

    <div class="steps-grid grid grid-cols-1 md:grid-cols-3 border-t border-b border-outline-variant divide-y md:divide-y-0 md:divide-x divide-outline-variant">

      <!-- Step 1 -->
      <div class="step-card reveal flex flex-col gap-gutter-sm" style="--reveal-delay: 0ms">
        <span class="step-tag">Step 1</span>

        <h3 class="font-title text-title-lg text-on-surface">
          Create an account and request an appointment
        </h3>

        <p class="font-body text-body-md text-on-surface-variant text-pretty">
          Customers create an account, choose a service and submit their preferred date range.
        </p>
      </div>

      <!-- Step 2 -->
      <div class="step-card reveal flex flex-col gap-gutter-sm" style="--reveal-delay: 90ms">
        <span class="step-tag">Step 2</span>

        <h3 class="font-title text-title-lg text-on-surface">
          The business reviews the request
        </h3>

        <p class="font-body text-body-md text-on-surface-variant text-pretty">
          The business reviews incoming requests and confirms, waitlists or rejects them.
        </p>
      </div>

      <!-- Step 3 -->
      <div class="step-card reveal flex flex-col gap-gutter-sm" style="--reveal-delay: 180ms">
        <span class="step-tag">Step 3</span>

        <h3 class="font-title text-title-lg text-on-surface">
          Stay informed about your request
        </h3>

        <p class="font-body text-body-md text-on-surface-variant text-pretty">
          Customers log in to check their request status and see appointment details when confirmed.
        </p>
      </div>

    </div>
  </div>
</section>


    
<!-- Features for Customers and Small Service Businesses -->
<section id="for-businesses" class="features-band border-t border-outline-variant">
  <div class="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-xl py-section md:py-24">

    <div class="max-w-2xl mb-12 flex flex-col gap-3 reveal">
      <span class="section-eyebrow">Built for both sides</span>
      <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
        Designed for both sides of the desk.
      </h2>
    </div>

    <div class="persona-grid grid grid-cols-1 md:grid-cols-2 border-t border-outline-variant divide-y md:divide-y-0 md:divide-x divide-outline-variant">

      <!-- For Customers -->
      <div class="persona-card reveal flex flex-col gap-gutter-lg" style="--reveal-delay: 60ms">

        <div class="pb-gutter-md border-b border-outline-variant">
          <span class="font-mono text-mono-sm text-status-pending uppercase tracking-wider">For customers</span>
          <h3 class="font-headline text-headline-md text-on-surface mt-1">
            Clarity without calling
          </h3>
        </div>

        <div class="feature-list flex flex-col gap-gutter-lg">

          <div class="flex items-start gap-gutter-md">
            <span class="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">visibility</span>
            <div>
              <h4 class="font-title text-title-md text-on-surface">Clear request status</h4>
              <p class="font-body text-body-md text-on-surface-variant mt-1">
                Log in to see whether your request is pending, confirmed, waitlisted or rejected.
              </p>
            </div>
          </div>

          <div class="flex items-start gap-gutter-md">
            <span class="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">event_note</span>
            <div>
              <h4 class="font-title text-title-md text-on-surface">Flexible date preferences</h4>
              <p class="font-body text-body-md text-on-surface-variant mt-1">
                Submit a preferred date range instead of waiting for a single specific appointment slot.
              </p>
            </div>
          </div>

          <div class="flex items-start gap-gutter-md">
            <span class="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">event_available</span>
            <div>
              <h4 class="font-title text-title-md text-on-surface">Appointment details in one place</h4>
              <p class="font-body text-body-md text-on-surface-variant mt-1">
                Check your confirmed appointment details and keep track of your requests from your account.
              </p>
            </div>
          </div>

        </div>
      </div>

      <!-- For Small Service Businesses -->
      <div class="persona-card reveal flex flex-col gap-gutter-lg" style="--reveal-delay: 150ms">

        <div class="pb-gutter-md border-b border-outline-variant">
          <span class="font-mono text-mono-sm text-status-pending uppercase tracking-wider">For businesses</span>
          <h3 class="font-headline text-headline-md text-on-surface mt-1">
            Control without admin
          </h3>
        </div>

        <div class="feature-list flex flex-col gap-gutter-lg">

          <div class="flex items-start gap-gutter-md">
            <span class="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">inbox</span>
            <div>
              <h4 class="font-title text-title-md text-on-surface">Organized request overview</h4>
              <p class="font-body text-body-md text-on-surface-variant mt-1">
                Manage incoming appointment requests in one structured place instead of scattered messages and notes.
              </p>
            </div>
          </div>

          <div class="flex items-start gap-gutter-md">
            <span class="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">event_busy</span>
            <div>
              <h4 class="font-title text-title-md text-on-surface">Approval before commitment</h4>
              <p class="font-body text-body-md text-on-surface-variant mt-1">
                Review each request and decide whether to confirm, waitlist or reject it based on your availability.
              </p>
            </div>
          </div>

          <div class="flex items-start gap-gutter-md">
            <span class="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">manage_accounts</span>
            <div>
              <h4 class="font-title text-title-md text-on-surface">Control over every request</h4>
              <p class="font-body text-body-md text-on-surface-variant mt-1 text-balance">
                View and manage requests for your business, update their status and keep appointment information organized.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  </div>
</section>

<!-- Clear Call-to-Action -->
<section id="get-started" class="cta-wrap border-t border-outline-variant">
  <div class="cta-card reveal">
    <div class="cta-card__fx" aria-hidden="true">
      <svg class="cta-trails" viewBox="0 0 1100 420" preserveAspectRatio="none">
        <defs>
          <linearGradient id="qlCtaTrail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#C98A4B" stop-opacity="0" />
            <stop offset="25%" stop-color="#C98A4B" stop-opacity="0.7" />
            <stop offset="50%" stop-color="#E8B681" stop-opacity="0.9" />
            <stop offset="75%" stop-color="#A65D43" stop-opacity="0.75" />
            <stop offset="100%" stop-color="#A65D43" stop-opacity="0" />
          </linearGradient>
          <filter id="qlCtaTrailGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="15" result="blur1" />
            <feGaussianBlur stdDeviation="5" result="blur2" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="blur2" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#qlCtaTrailGlow)">
          <path class="cta-trail cta-trail--1" d="M-100,50 C200,-50 600,500 1200,200" stroke="url(#qlCtaTrail)" />
          <path class="cta-trail cta-trail--2" d="M-100,60 C200,-30 600,510 1200,215" stroke="url(#qlCtaTrail)" />
          <path class="cta-trail cta-trail--3" d="M-100,70 C200,-10 600,520 1200,230" stroke="url(#qlCtaTrail)" />
          <path class="cta-trail cta-trail--4" d="M-100,80 C200,10 600,530 1200,245" stroke="url(#qlCtaTrail)" />
          <path class="cta-trail cta-trail--5" d="M-100,90 C200,30 600,540 1200,260" stroke="url(#qlCtaTrail)" />
          <path class="cta-trail cta-trail--6" d="M-100,100 C200,50 600,550 1200,275" stroke="url(#qlCtaTrail)" />
          <path class="cta-trail cta-trail--core" d="M-100,80 C200,-20 600,480 1200,220" />
        </g>
      </svg>
      <div class="cta-glow cta-glow--a"></div>
      <div class="cta-glow cta-glow--b"></div>
      <div class="cta-particles" id="cta-particles"></div>
    </div>

    <div class="cta-card__content">
      <span class="eyebrow-pill eyebrow--light">
        <span class="pulse-dot" aria-hidden="true"></span>
        Ready when you are
      </span>

      <h2 class="cta-card__title">
        Bring calm to your booking desk.
      </h2>

      <p class="cta-card__lead">
        Give your customers a clearer way to request appointments and manage incoming requests with less uncertainty.
      </p>

      <div class="cta-card__actions">
        <a
          href="/signup/"
          class="btn-light inline-flex items-center justify-center gap-2 px-gutter-lg py-3 font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Create your account
          <span class="material-symbols-outlined text-[18px] icon-shift" aria-hidden="true">arrow_forward</span>
        </a>
        <a
          href="#how-it-works"
          class="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-gutter-lg py-3 font-label text-label-lg text-white/80 hover:text-white hover:border-white/40 transition-colors"
        >
          See how it works
        </a>
      </div>

      <div class="cta-card__meta" aria-hidden="true">
        <span>Clear status</span>
        <span>Flexible dates</span>
        <span>Built for small teams</span>
      </div>
    </div>
  </div>
</section>

  </main>

 
<!-- Minimal Footer -->
<footer class="site-footer border-t border-outline-variant bg-surface">
  <div class="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-xl py-gutter-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-lg">

    <div class="flex items-center gap-gutter-md">
      <span class="font-headline text-title-lg text-on-surface">
        QueueLess
      </span>

      <span class="font-label text-label-sm text-on-surface-variant">
        © 2026 QueueLess
      </span>
    </div>

    <nav aria-label="Footer" class="flex flex-wrap items-center gap-gutter-lg">
      <a href="#how-it-works" class="font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change">
        Privacy
      </a>

      <a href="#for-businesses" class="font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change">
        Terms
      </a>
    </nav>

  </div>
</footer>

`;

const loginLink = document.getElementById("auth-login-link");
const signupLink = document.getElementById("auth-signup-link");
const userMenu = document.getElementById("auth-user-menu");
const userMenuBtn = document.getElementById("auth-user-menu-btn");
const userDropdown = document.getElementById("auth-user-dropdown");
const desktopBusinessesLink = document.getElementById(
  "desktop-businesses-link",
);
const desktopProfileLink = document.getElementById("desktop-profile-link");

const mobileLoginLink = document.getElementById("mobile-login-link");
const mobileSignupLink = document.getElementById("mobile-signup-link");
const mobileDashboardLink = document.getElementById("mobile-dashboard-link");
const mobileBusinessesLink = document.getElementById("mobile-businesses-link");
const mobileProfileLink = document.getElementById("mobile-profile-link");

const logoutBtn = document.getElementById("auth-logout-btn");
const mobileLogoutBtn = document.getElementById("mobile-logout-btn");

const mobileNavToggle = document.getElementById("mobile-nav-toggle");
const mobileNav = document.getElementById("mobile-nav");

/*
export function handleUnauthorized() {
  const token = localStorage.getItem("token");

  if (!token) return;

  localStorage.removeItem("token");
  localStorage.removeItem("user");

  // showToast("Your session has expired. Please log in again.", { type: "error" });

  window.location.href = "/login/";
}

export async function apiFetch(url, options = {}) {
  const response = await fetch(url, options);

  if (response.status === 401) {
    handleUnauthorized();
    return;
  }

  return response;
}
  

const mobileProfileLink = document.getElementById("mobile-profile-link");

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

if (token && user?.role === "customer") {
  mobileProfileLink?.classList.remove("hidden");
  mobileBusinessesLink?.classList.remove("hidden");
}
*/
function updateAuthUI() {
  const token = localStorage.getItem("token");

  let user;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const isLoggedIn =
    Boolean(token) &&
    user &&
    (user.role === "customer" || user.role === "business");

  // Desktop authentication
  loginLink?.classList.toggle("hidden", Boolean(isLoggedIn));
  signupLink?.classList.toggle("hidden", Boolean(isLoggedIn));
  userMenu?.classList.toggle("hidden", !isLoggedIn);

  // Mobile authentication
  mobileLoginLink?.classList.toggle("hidden", Boolean(isLoggedIn));
  mobileSignupLink?.classList.toggle("hidden", Boolean(isLoggedIn));
  mobileDashboardLink?.classList.toggle("hidden", !isLoggedIn);

  const isCustomer = isLoggedIn && user.role === "customer";

  // Desktop role-based links
  desktopBusinessesLink?.classList.toggle("hidden", !isCustomer);
  desktopProfileLink?.classList.toggle("hidden", !isCustomer);

  // Mobile role-based links
  mobileBusinessesLink?.classList.toggle("hidden", !isCustomer);
  mobileProfileLink?.classList.toggle("hidden", !isCustomer);
  //mobileDashboardLink?.classList.toggle("hidden", !isLoggedIn);
  // mobileBusinessesLink?.classList.toggle("hidden", !isLoggedIn);
  mobileLogoutBtn?.classList.toggle("hidden", !isLoggedIn);

  if (isLoggedIn) {
    const dashboardUrl =
      user.role === "business"
        ? "/business-dashboard/"
        : "/customer-dashboard/";

    const dashboardLink = document.getElementById("desktop-dashboard-link");

    if (dashboardLink) dashboardLink.href = dashboardUrl;
    if (mobileDashboardLink) mobileDashboardLink.href = dashboardUrl;

    const userName = user.name || "User";

    document.getElementById("auth-user-name").textContent = userName;

    const nameParts = userName.trim().split(/\s+/);
    const initials =
      nameParts.length > 1
        ? nameParts[0][0] + nameParts[nameParts.length - 1][0]
        : nameParts[0].slice(0, 2);

    document.getElementById("auth-user-initials").textContent =
      initials.toUpperCase();
  }
}

updateAuthUI();

// Desktop user dropdown
userMenuBtn?.addEventListener("click", () => {
  setMenuOpen(userMenuBtn, userDropdown);
});

// Close desktop dropdown when clicking outside
document.addEventListener("click", (event) => {
  if (
    userMenuBtn &&
    userDropdown &&
    !userMenuBtn.contains(event.target) &&
    !userDropdown.contains(event.target)
  ) {
    setMenuOpen(userMenuBtn, userDropdown, false);
  }
});

// Mobile navigation
mobileNavToggle?.addEventListener("click", () => {
  setMenuOpen(mobileNavToggle, mobileNav);
});

mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    setMenuOpen(mobileNavToggle, mobileNav, false);
  });
});

// Logout
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  exitAndNavigate("/");
}

logoutBtn?.addEventListener("click", logout);
mobileLogoutBtn?.addEventListener("click", logout);

const tabs = document.querySelectorAll(".filter-tab");
const rows = document.querySelectorAll(".request-row");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const filter = tab.dataset.filter;

    // Update active tab
    tabs.forEach((item) => {
      const isActive = item === tab;

      item.setAttribute("aria-selected", isActive);

      item.classList.toggle("bg-secondary", isActive);
      item.classList.toggle("text-on-secondary", isActive);
      item.classList.toggle("text-on-surface-variant", !isActive);
    });

    // Filter table rows
    rows.forEach((row) => {
      const status = row.dataset.status;

      const shouldShow = filter === "all" || status === filter;

      row.classList.toggle("hidden", !shouldShow);
    });
  });
});

// Decorative floating particles in the closing call-to-action
const ctaParticles = document.getElementById("cta-particles");

if (ctaParticles && !prefersReducedMotion()) {
  const particleCount = 22;

  for (let index = 0; index < particleCount; index += 1) {
    const particle = document.createElement("span");
    const size = 2 + (index % 4);

    particle.className = "cta-particle";
    particle.setAttribute("aria-hidden", "true");
    particle.style.left = `${(index * 37 + 11) % 100}%`;
    particle.style.top = `${(index * 29 + 14) % 100}%`;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.animationDuration = `${7 + (index % 6) * 1.4}s`;
    particle.style.animationDelay = `${(index * 0.7) % 8}s`;

    ctaParticles.appendChild(particle);
  }
}
