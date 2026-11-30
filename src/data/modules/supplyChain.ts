import type { Module } from '../types';

export const supplyChain: Module = {
  id: 'supply-chain-security',
  code: 'SS',
  name: { id: 'Supply Chain Security', en: 'Supply Chain Security' },
  description: {
    id: 'Melindungi jalur dari kode sumber sampai artefak yang berjalan di production: dependency, pipeline CI, dan build.',
    en: 'Protecting the path from source code to the artifact running in production: dependencies, CI pipelines, and builds.',
  },
  diagram: {
    title: { id: 'Titik rawan di rantai pasok software', en: 'Weak points in the software supply chain' },
    rows: [
      [{ id: 'src', label: { id: 'Kode sumber', en: 'Source code' }, sub: { id: 'branch protection, review', en: 'branch protection, review' }, tone: 'primary' }],
      [{ id: 'deps', label: { id: 'Dependency', en: 'Dependencies' }, sub: { id: 'lockfile, registry, typosquatting', en: 'lockfile, registry, typosquatting' }, tone: 'warning' }],
      [{ id: 'ci', label: { id: 'Pipeline CI', en: 'CI pipeline' }, sub: { id: 'action dipin SHA, token minimal', en: 'SHA-pinned actions, minimal tokens' }, tone: 'warning' }],
      [{ id: 'art', label: { id: 'Artefak', en: 'Artifact' }, sub: { id: 'SBOM + signature', en: 'SBOM + signature' }, tone: 'accent' }],
      [{ id: 'prod', label: { id: 'Production', en: 'Production' }, sub: { id: 'hanya jalankan artefak terverifikasi', en: 'run only verified artifacts' }, tone: 'success' }],
    ],
    edges: [
      { from: 'src', to: 'deps' },
      { from: 'deps', to: 'ci' },
      { from: 'ci', to: 'art' },
      { from: 'art', to: 'prod' },
    ],
  },
  practices: [
    {
      id: 'ss-lockfile-ci',
      priority: 'must',
      title: { id: 'Commit lockfile dan install secara deterministik', en: 'Commit lockfiles and install deterministically' },
      summary: {
        id: 'Simpan lockfile di repo dan gunakan perintah install yang patuh lockfile di CI (npm ci, pip install --require-hashes, go mod verify).',
        en: 'Keep lockfiles in the repo and use lockfile-respecting installs in CI (npm ci, pip install --require-hashes, go mod verify).',
      },
      why: {
        id: 'Tanpa lockfile, build hari ini dan besok bisa memakai versi dependency berbeda, termasuk versi yang baru saja disusupi.',
        en: "Without a lockfile, today's and tomorrow's builds can pull different dependency versions, including one that was just compromised.",
      },
      how: {
        id: ['Review perubahan lockfile di PR seperti kode biasa.', 'Perbarui dependency lewat PR otomatis (Dependabot/Renovate), bukan diam-diam saat build.'],
        en: ['Review lockfile changes in PRs like regular code.', 'Update dependencies through automated PRs (Dependabot/Renovate), not silently during builds.'],
      },
      scenario: {
        id: 'Build hari Senin lulus, tapi build hari Selasa gagal di production padahal tidak ada kode yang berubah. Tanpa lockfile, npm install memilih versi terbaru yang cocok dengan ^1.2.0, dan sebuah dependency transitif baru saja merilis versi minor yang rusak. Dengan lockfile dan npm ci, build Selasa memakai versi yang persis sama dengan hari Senin.',
        en: 'Monday\'s build passed, but Tuesday\'s build broke in production with no code changes. Without a lockfile, npm install picked the newest version matching ^1.2.0, and a transitive dependency had just shipped a broken minor release. With a lockfile and npm ci, Tuesday\'s build uses exactly the same versions as Monday\'s.',
      },
      references: [
        { label: 'npm Docs — npm ci', url: 'https://docs.npmjs.com/cli/v10/commands/npm-ci' },
        { label: 'pip Docs — Secure installs (hash-checking mode)', url: 'https://pip.pypa.io/en/stable/topics/secure-installs/' },
      ],
      tags: ['lockfile', 'npm ci', 'reproducible build', 'dependencies'],
    },
    {
      id: 'ss-pin-actions',
      priority: 'must',
      title: { id: 'Pin GitHub Actions ke commit SHA', en: 'Pin GitHub Actions to a commit SHA' },
      summary: {
        id: 'Rujuk action pihak ketiga dengan SHA lengkap, bukan tag seperti @v4 yang bisa dipindahkan.',
        en: 'Reference third-party actions by full SHA, not tags like @v4 that can be moved.',
      },
      why: {
        id: 'Tag bisa dipindahkan ke commit lain oleh pemilik atau penyerang yang mengambil alih repo action, dan kode itu langsung jalan di CI kamu dengan akses ke secret.',
        en: 'Tags can be moved to other commits by the owner or an attacker who takes over the action repo, and that code runs in your CI with access to secrets.',
      },
      how: {
        id: ['Tulis SHA dengan komentar versi, misalnya uses: actions/checkout@<sha> # v4.2.2.', 'Biarkan Dependabot memperbarui SHA tersebut lewat PR.'],
        en: ['Write the SHA with a version comment, e.g. uses: actions/checkout@<sha> # v4.2.2.', 'Let Dependabot update those SHAs through PRs.'],
      },
      scenario: {
        id: 'Kasus tj-actions/changed-files (Maret 2025, CVE-2025-30066): penyerang memindahkan tag versi action populer ini ke commit berbahaya yang mencetak secret CI ke log workflow. Repo yang merujuk tag seperti @v35 ikut menjalankan kode itu, sedangkan repo yang mem-pin SHA commit yang aman tidak terdampak.',
        en: 'The tj-actions/changed-files case (March 2025, CVE-2025-30066): attackers moved this popular action\'s version tags to a malicious commit that dumped CI secrets into workflow logs. Repos referencing tags like @v35 ran that code, while repos pinned to a known-good commit SHA were unaffected.',
      },
      references: [
        { label: 'GitHub Docs — Security hardening for GitHub Actions', url: 'https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions' },
        { label: 'Wiz — tj-actions/changed-files supply chain attack (CVE-2025-30066)', url: 'https://www.wiz.io/blog/github-action-tj-actions-changed-files-supply-chain-attack-cve-2025-30066' },
      ],
      tags: ['github actions', 'ci', 'pinning', 'sha'],
    },
    {
      id: 'ss-ci-least-privilege',
      priority: 'must',
      title: { id: 'Token CI dengan izin minimal dan tanpa kunci jangka panjang', en: 'Least-privilege CI tokens, no long-lived keys' },
      summary: {
        id: 'Batasi izin token CI per job, dan pakai OIDC untuk deploy ke cloud alih-alih menyimpan access key permanen.',
        en: 'Restrict CI token permissions per job, and use OIDC for cloud deploys instead of storing permanent access keys.',
      },
      why: {
        id: 'Pipeline CI punya akses ke production. Kalau bocor, kunci jangka panjang memberi penyerang akses yang lama dan luas.',
        en: 'CI pipelines can reach production. If leaked, long-lived keys give attackers broad, lasting access.',
      },
      how: {
        id: [
          'Set permissions: contents: read sebagai default di workflow, lalu tambah hanya yang perlu per job.',
          'Jangan jalankan workflow dengan secret untuk PR dari fork tanpa review.',
          'Pakai OIDC (role berumur pendek) untuk AWS/GCP/Azure.',
        ],
        en: [
          'Set permissions: contents: read as the workflow default and grant only what each job needs.',
          "Don't run workflows with secrets on fork PRs without review.",
          'Use OIDC (short-lived roles) for AWS/GCP/Azure.',
        ],
      },
      scenario: {
        id: 'Kasus Codecov 2021: skrip Bash Uploader yang dipakai di banyak pipeline CI dimodifikasi penyerang selama sekitar dua bulan untuk mengirim environment variable CI, termasuk token dan kunci, ke server penyerang. Tim yang menyimpan access key cloud permanen di CI harus merotasi semuanya; dengan OIDC, yang bocor hanya kredensial berumur pendek yang cepat kedaluwarsa.',
        en: 'The Codecov case (2021): attackers modified the Bash Uploader script used in many CI pipelines for about two months so it sent CI environment variables, including tokens and keys, to their server. Teams storing permanent cloud access keys in CI had to rotate everything; with OIDC, only short-lived credentials that expire quickly would leak.',
      },
      references: [
        { label: 'GitHub Docs — About security hardening with OpenID Connect', url: 'https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/about-security-hardening-with-openid-connect' },
        { label: 'Codecov — Security update (Bash Uploader incident)', url: 'https://about.codecov.io/security-update/' },
      ],
      tags: ['ci', 'oidc', 'permissions', 'secrets'],
    },
    {
      id: 'ss-dependency-confusion',
      priority: 'should',
      title: { id: 'Cegah dependency confusion dan typosquatting', en: 'Prevent dependency confusion and typosquatting' },
      summary: {
        id: 'Pakai scope/namespace untuk paket internal, kunci registry per scope, dan periksa nama paket baru dengan teliti.',
        en: 'Use scopes/namespaces for internal packages, pin registries per scope, and check new package names carefully.',
      },
      why: {
        id: 'Penyerang bisa mempublikasikan paket publik dengan nama yang sama seperti paket internal kamu, atau nama yang mirip seperti "reqeusts", supaya terpasang tanpa sengaja.',
        en: 'Attackers publish public packages with your internal package names, or look-alikes like "reqeusts", hoping they get installed by mistake.',
      },
      how: {
        id: [
          'Paket internal memakai scope (misalnya @perusahaan/…) yang diarahkan ke registry privat.',
          'Sebelum menambah dependency baru, cek pemelihara, jumlah unduhan, dan aktivitasnya.',
          'Waspadai paket dengan install script yang tidak diperlukan.',
        ],
        en: [
          'Internal packages use a scope (e.g. @company/…) mapped to your private registry.',
          'Before adding a dependency, check its maintainers, downloads, and activity.',
          'Be wary of packages with unnecessary install scripts.',
        ],
      },
      scenario: {
        id: 'Pada 2021, peneliti keamanan Alex Birsan mempublikasikan paket ke registry publik dengan nama yang sama seperti paket internal Apple, Microsoft, PayPal, dan puluhan perusahaan lain. Karena nomor versinya lebih tinggi, build tool di perusahaan-perusahaan itu memilih paket publik tersebut dan menjalankan kodenya di jaringan internal. Scope yang dikunci ke registry privat membuat paket publik bernama sama tidak pernah dipilih.',
        en: 'In 2021, security researcher Alex Birsan published packages to public registries using the same names as internal packages at Apple, Microsoft, PayPal, and dozens of other companies. Because their version numbers were higher, those companies\' build tools picked the public packages and ran the code inside internal networks. A scope locked to a private registry means a same-named public package is never chosen.',
      },
      references: [
        { label: 'npm Docs — Scopes', url: 'https://docs.npmjs.com/cli/v10/using-npm/scope' },
        { label: 'Snyk — Detect and prevent dependency confusion attacks on npm', url: 'https://snyk.io/blog/detect-prevent-dependency-confusion-attacks-npm-supply-chain-security/' },
      ],
      tags: ['dependency confusion', 'typosquatting', 'registry', 'npm'],
    },
    {
      id: 'ss-sbom-signing',
      priority: 'should',
      title: { id: 'SBOM dan tanda tangan artefak', en: 'SBOMs and signed artifacts' },
      summary: {
        id: 'Buat daftar komponen (SBOM) untuk setiap build dan tandatangani image/artefak, lalu verifikasi sebelum deploy.',
        en: 'Generate a component list (SBOM) for every build, sign images/artifacts, and verify them before deploying.',
      },
      why: {
        id: 'Saat ada kerentanan baru seperti Log4Shell, SBOM menjawab "apakah kita terdampak?" dalam hitungan menit. Signature memastikan yang berjalan memang hasil build resmi.',
        en: 'When a new vulnerability like Log4Shell drops, an SBOM answers "are we affected?" in minutes. Signatures ensure what runs is your official build.',
      },
      how: {
        id: ['Buat SBOM format CycloneDX atau SPDX (misalnya dengan Syft).', 'Tandatangani image dengan Sigstore cosign dan tolak image tanpa signature di cluster.'],
        en: ['Produce SBOMs in CycloneDX or SPDX (e.g. with Syft).', 'Sign images with Sigstore cosign and reject unsigned images in the cluster.'],
      },
      scenario: {
        id: 'Saat Log4Shell (CVE-2021-44228) diumumkan pada Desember 2021, banyak tim butuh berhari-hari untuk tahu aplikasi mana yang memakai log4j, termasuk yang terbawa sebagai dependency transitif. Tim yang punya SBOM untuk setiap build cukup mencari log4j-core di semua SBOM dan mendapat daftar aplikasi terdampak dalam hitungan menit.',
        en: 'When Log4Shell (CVE-2021-44228) was disclosed in December 2021, many teams spent days figuring out which apps used log4j, including as a transitive dependency. Teams with an SBOM for every build just searched all SBOMs for log4j-core and had the list of affected apps within minutes.',
      },
      references: [
        { label: 'SLSA — Supply-chain Levels for Software Artifacts', url: 'https://slsa.dev/' },
        { label: 'CISA — Software Bill of Materials (SBOM)', url: 'https://www.cisa.gov/sbom' },
        { label: 'Sigstore — Documentation', url: 'https://docs.sigstore.dev/' },
      ],
      tags: ['sbom', 'cosign', 'sigstore', 'slsa', 'provenance'],
    },
    {
      id: 'ss-minimal-images',
      priority: 'nice',
      title: { id: 'Image container yang minimal', en: 'Minimal container images' },
      summary: {
        id: 'Pakai base image kecil (distroless/alpine/slim) dan multi-stage build supaya tool build tidak ikut ke production.',
        en: 'Use small base images (distroless/alpine/slim) and multi-stage builds so build tools never ship to production.',
      },
      why: {
        id: 'Setiap paket tambahan di image adalah potensi kerentanan, dan shell/package manager memudahkan penyerang bergerak setelah masuk.',
        en: 'Every extra package in an image is a potential vulnerability, and shells/package managers help attackers move once inside.',
      },
      how: {
        id: ['Jalankan proses sebagai user non-root.', 'Scan image di CI dan rebuild rutin untuk mendapat patch base image.'],
        en: ['Run the process as a non-root user.', 'Scan images in CI and rebuild regularly to pick up base image patches.'],
      },
      scenario: {
        id: 'Image sebuah service Node.js dibangun dari base image penuh yang ikut membawa compiler, curl, dan ratusan paket OS. Scanner menemukan ratusan CVE, kebanyakan dari paket yang tidak pernah dipakai, dan penyerang yang berhasil masuk bisa memakai curl untuk mengunduh tool tambahan. Multi-stage build dengan base distroless memangkas daftar itu dan tidak menyediakan shell sama sekali.',
        en: 'A Node.js service image was built on a full base image carrying a compiler, curl, and hundreds of OS packages. The scanner found hundreds of CVEs, mostly in packages never used, and an attacker who got in could use curl to download more tools. A multi-stage build on a distroless base shrinks that list and ships no shell at all.',
      },
      references: [
        { label: 'Docker Docs — Multi-stage builds', url: 'https://docs.docker.com/build/building/multi-stage/' },
        { label: 'GoogleContainerTools — Distroless container images', url: 'https://github.com/GoogleContainerTools/distroless' },
      ],
      tags: ['container', 'distroless', 'multi-stage', 'non-root'],
    },
  ],
};
