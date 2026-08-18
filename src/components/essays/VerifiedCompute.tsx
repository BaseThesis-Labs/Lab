import { EssayLayout, P } from './EssayLayout';
import { CoverGraphic } from './synth/CoverGraphic';

export function VerifiedCompute() {
  return (
    <EssayLayout
      meta={{
        index: '002',
        title: 'Verified Compute',
        italicized: ['Verified'],
        authors:
          'Siddhant Saxena · @sidgraph · Ria Picardo · @picardo_ria · Sarthak Kapil · @thesisofsarthak',
        date: 'August 2026',
        reading: '40 min read',
        cover: <CoverGraphic theme="dark" bg="#0A0A0A" scrim={false} />,
        coverAlt:
          'A field of warm off-lattice dots crossing an isometric cube and resolving into cool quantised tiles.',
      }}
    >
      <P dropCap>Placeholder — replaced in Task 5.</P>
    </EssayLayout>
  );
}
