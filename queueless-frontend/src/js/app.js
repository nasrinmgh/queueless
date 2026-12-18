const app = document.querySelector("#app");

app.innerHTML = `
 <header class="bg-ivory border-b border-stone">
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
                        <span class="material-symbols-outlined text-[18px]">
                            expand_more
                        </span>
                    </button>

                    <div id="auth-user-dropdown"
                        class="hidden absolute right-0 mt-2 w-48 rounded-md border border-stone bg-ivory py-1 shadow-lg z-50">

                        <a id="desktop-dashboard-link" href="/customer-dashboard/"
                            class="block px-4 py-2 text-charcoal hover:bg-stone">
                            Dashboard
                        </a>
                        <a id="desktop-businesses-link" href="/businesses/"
                            class="hidden block px-4 py-2 text-charcoal hover:bg-stone"">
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
        <div id="mobile-nav" class="hidden md:hidden border-t border-stone py-4">
            <div class="flex flex-col gap-4">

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

    </nav>
</header>


  <main>
    

<!-- Hero Section -->
<section class="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-xl pt-12 pb-section md:pt-20 md:pb-24">
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-12 items-start">

    <!-- Editorial Copy Column -->
    <div class="lg:col-span-5 flex flex-col gap-gutter-lg pt-2">

      <h1 class="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
        Appointment requests, without the uncertainty.
      </h1>

      <p class="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
        QueueLess helps customers request appointments and track their status, while giving small businesses a simple way to manage incoming requests.
      </p>

      <div class="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
        <a
          href="/register"
          class="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-150 ease-state-change hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Get started
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
        </a>

        <a
          href="#how-it-works"
          class="inline-flex items-center justify-center bg-surface-container-low text-on-surface border border-outline-variant px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-150 ease-state-change hover:bg-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          How it works
        </a>
      </div>

      <div class="pt-gutter-md border-t border-outline-variant flex items-center gap-gutter-lg">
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
      <div class="bg-surface-container-low border border-outline-variant rounded overflow-hidden">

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
            class="flex flex-wrap items-center gap-1 bg-surface border border-outline-variant rounded p-1 min-w-0"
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
</section>



    
<!-- Three-Step How It Works Section -->
<section id="how-it-works" class="border-t border-outline-variant bg-surface">
  <div class="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-xl py-section md:py-24">

    <div class="max-w-xl mb-12">
      <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
        Three simple steps from request to appointment.
      </h2>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 border-t border-b border-outline-variant divide-y md:divide-y-0 md:divide-x divide-outline-variant">

      <!-- Step 1 -->
      <div class="py-gutter-xl md:pr-gutter-xl flex flex-col gap-gutter-sm">
        <span class="font-mono text-mono-sm text-status-pending">Step 1</span>

        <h3 class="font-title text-title-lg text-on-surface">
          Create an account and request an appointment
        </h3>

        <p class="font-body text-body-md text-on-surface-variant text-pretty">
          Customers create an account, choose a service and submit their preferred date range.
        </p>
      </div>

      <!-- Step 2 -->
      <div class="py-gutter-xl md:px-gutter-xl flex flex-col gap-gutter-sm">
        <span class="font-mono text-mono-sm text-status-pending">Step 2</span>

        <h3 class="font-title text-title-lg text-on-surface">
          The business reviews the request
        </h3>

        <p class="font-body text-body-md text-on-surface-variant text-pretty">
          The business reviews incoming requests and confirms, waitlists or rejects them.
        </p>
      </div>

      <!-- Step 3 -->
      <div class="py-gutter-xl md:pl-gutter-xl flex flex-col gap-gutter-sm">
        <span class="font-mono text-mono-sm text-status-pending">Step 3</span>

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
<section id="for-businesses" class="border-t border-outline-variant bg-surface-container-low">
  <div class="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-xl py-section md:py-24">

    <div class="max-w-xl mb-12">
      <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
        Designed for both sides of the desk.
      </h2>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 border-t border-outline-variant divide-y md:divide-y-0 md:divide-x divide-outline-variant">

      <!-- For Customers -->
      <div class="pt-gutter-xl pb-gutter-xl md:pr-12 flex flex-col gap-gutter-lg">

        <div class="pb-gutter-md border-b border-outline-variant">
          <span class="font-mono text-mono-sm text-status-pending">For customers</span>
          <h3 class="font-headline text-headline-md text-on-surface mt-1">
            Clarity without calling
          </h3>
        </div>

        <div class="flex flex-col gap-gutter-lg">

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
      <div class="pt-gutter-xl pb-gutter-xl md:pl-12 flex flex-col gap-gutter-lg">

        <div class="pb-gutter-md border-b border-outline-variant">
          <span class="font-mono text-mono-sm text-status-pending">For businesses</span>
          <h3 class="font-headline text-headline-md text-on-surface mt-1">
            Control without admin
          </h3>
        </div>

        <div class="flex flex-col gap-gutter-lg">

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
<section id="get-started" class="border-t border-outline-variant bg-surface">
  <div class="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-xl py-section md:py-24 flex flex-col md:flex-row md:items-end justify-between gap-gutter-xl">

    <div class="max-w-xl flex flex-col gap-gutter-md">
      <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
        Bring calm to your booking desk.
      </h2>

      <p class="font-body text-body-lg text-on-surface-variant text-pretty">
        Give your customers a clearer way to request appointments and manage incoming requests with less uncertainty.
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-gutter-md">
      <a
        href="/register"
        class="inline-flex items-center justify-center bg-primary text-on-primary px-gutter-lg py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Create your account
      </a>
    </div>

  </div>
</section>

  </main>

 
<!-- Minimal Footer -->
<footer class="border-t border-outline-variant bg-surface">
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

  alert("Your session has expired. Please log in again.");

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

  let user = null;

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
  const isExpanded = userMenuBtn.getAttribute("aria-expanded") === "true";

  userMenuBtn.setAttribute("aria-expanded", String(!isExpanded));
  userDropdown?.classList.toggle("hidden");
});

// Close desktop dropdown when clicking outside
document.addEventListener("click", (event) => {
  if (
    userMenuBtn &&
    userDropdown &&
    !userMenuBtn.contains(event.target) &&
    !userDropdown.contains(event.target)
  ) {
    userDropdown.classList.add("hidden");
    userMenuBtn.setAttribute("aria-expanded", "false");
  }
});

// Mobile navigation
mobileNavToggle?.addEventListener("click", () => {
  const isExpanded = mobileNavToggle.getAttribute("aria-expanded") === "true";

  mobileNavToggle.setAttribute("aria-expanded", String(!isExpanded));
  mobileNav?.classList.toggle("hidden");
});

// Logout
function logout() {
  const mainContent = document.querySelector("main");

  if (!mainContent) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
    return;
  }

  mainContent.classList.add("page-exit");

  setTimeout(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  }, 280);
}

logoutBtn?.addEventListener("click", logout);
mobileLogoutBtn?.addEventListener("click", logout);

updateAuthUI();

logoutBtn?.addEventListener("click", () => {
  const mainContent = document.querySelector("main");

  if (!mainContent) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
    return;
  }

  mainContent.classList.add("page-exit");

  setTimeout(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/";
  }, 280);

  updateAuthUI();
});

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
