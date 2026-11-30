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
      references: [{ label: 'SLSA — Supply-chain Levels for Software Artifacts', url: 'https://slsa.dev/' }],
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
      tags: ['container', 'distroless', 'multi-stage', 'non-root'],
    },
  ],
};
