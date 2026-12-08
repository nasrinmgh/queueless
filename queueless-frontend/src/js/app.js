const app = document.querySelector("#app");

app.innerHTML = `
 
<header class="bg-ivory border-b border-stone">
  <nav class="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

    <a href="/" class="text-2xl font-bold text-charcoal">
      QueueLess<span class="text-terracotta"><svg
  width="22"
  height="22"
  viewBox="0 0 24 24"
  fill="none"
  aria-hidden="true"
  class="text-primary"
>
  <rect x="3" y="4" width="18" height="3" fill="currentColor"></rect>
  <rect x="3" y="10.5" width="12" height="3" fill="#252A27"></rect>
  <rect x="3" y="17" width="18" height="3" fill="#252A27"></rect>
</svg></span>
    </a>
    <div class="hidden flex md:flex items-center gap-8 ">
      <a href="#how-it-works" class="text-charcoal">How it works</a>
      <a href="#for-businesses" class="text-charcoal">For businesses</a>
    </div>

    <div class="flex items-center gap-5">
      <a href="/login" class="text-charcoal">Log in</a>

      <a href="/register"
         class="rounded-md bg-terracotta px-5 py-3 text-white">
        Get started
      </a>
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



    <section class="features container" id="how-it-works">
      <div class="section-heading">
        <span class="eyebrow">WHY QUEUELESS?</span>
        <h2>Waiting shouldn't be a guessing game.</h2>
        <p>
          Keep appointment requests organized and know what happens next.
        </p>
      </div>

      <div class="feature-grid">
        <article class="feature-card">
          <h3>Create an account and request an appointment</h3>
          <p>
           Customers create an account, choose a service and submit their preferred date range.
          </p>
        </article>

        <article class="feature-card">
          <h3>The business reviews the request</h3>
          <p>
The business reviews incoming requests and confirms, waitlists or rejects them.          </p>
        </article>

        <article class="feature-card">
          <h3>Stay informed about your request</h3>
          <p>
 Customers log in to check their request status and see appointment details when confirmed.          </p>
        </article>
      </div>
    </section>

    <section class="business-section" id="for-businesses">
      <div class="container business-content">
        <div>
          <span class="eyebrow">FOR SMALL BUSINESSES</span>
          <h2>Spend less time managing requests.</h2>
          <p>
            Keep customer requests organized and manage appointment
            availability more efficiently.
          </p>
        </div>

        <a href="/business/register" class="btn btn-primary">
          Join as a business
        </a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container">
      <a href="/" class="logo">QueueLess<span>.</span></a>
      <p>Simple appointments. Clear communication.</p>
    </div>
  </footer>
`;
