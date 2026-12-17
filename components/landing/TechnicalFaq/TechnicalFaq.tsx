import { Plus } from "lucide-react";
import { marketingFaqs } from "@/lib";
export function TechnicalFaq() {
	return (
		<section id="faq" data-aos="fade-up" className="gv-wrap gv-block gv-faq">
			<div>
				<p className="gv-label">FAQ</p>
				<h2>Pertanyaan umum</h2>
			</div>
			<div>
				{marketingFaqs.map(({ question, answer }) => (
					<details key={question}>
						<summary>
							{question}
							<Plus size={18} className="shrink-0" />
						</summary>
						<p>{answer}</p>
					</details>
				))}
			</div>
		</section>
	);
}
