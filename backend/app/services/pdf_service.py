from __future__ import annotations

from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


DISCLAIMER = (
    "This prediction is for educational and screening support only. It is not a "
    "medical diagnosis and should not replace consultation with a qualified "
    "healthcare professional."
)


def format_label(value: str) -> str:
    return value.replace("_", " ").title()


def format_bool(value: bool) -> str:
    return "Yes" if value else "No"


def build_key_value_table(rows: list[tuple[str, str]]) -> Table:
    table = Table(rows, colWidths=[2.4 * inch, 3.8 * inch])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#F3F4F6")),
                ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#111827")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D1D5DB")),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    return table


def generate_prediction_pdf(user, prediction) -> BytesIO:
    buffer = BytesIO()
    document = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=54,
        leftMargin=54,
        topMargin=54,
        bottomMargin=54,
        title=f"Kidney Prediction Report #{prediction.id}",
    )

    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="Muted",
            parent=styles["BodyText"],
            fontSize=9,
            textColor=colors.HexColor("#4B5563"),
            leading=12,
        )
    )
    styles.add(
        ParagraphStyle(
            name="SectionTitle",
            parent=styles["Heading2"],
            fontSize=13,
            textColor=colors.HexColor("#111827"),
            spaceBefore=12,
            spaceAfter=8,
        )
    )

    created_at = (
        prediction.created_at.strftime("%B %d, %Y %I:%M %p")
        if prediction.created_at
        else "Unavailable"
    )
    probability_percent = f"{prediction.ckd_probability * 100:.1f}%"

    story = [
        Paragraph("Kidney Disease Prediction Report", styles["Title"]),
        Paragraph(DISCLAIMER, styles["Muted"]),
        Spacer(1, 14),
        build_key_value_table(
            [
                ("Patient Name", user.full_name),
                ("Email", user.email),
                ("Report Date", created_at),
                ("Risk Result", prediction.risk_category),
                ("CKD Probability", probability_percent),
                ("Model Prediction", prediction.model_prediction),
            ]
        ),
        Paragraph("Recommendation", styles["SectionTitle"]),
        Paragraph(prediction.recommendation, styles["BodyText"]),
    ]

    factors = prediction.contributing_factors or []
    if factors:
        story.extend(
            [
                Paragraph("Contributing Factors", styles["SectionTitle"]),
                build_key_value_table(
                    [(f"Factor {index}", factor) for index, factor in enumerate(factors, 1)]
                ),
            ]
        )

    if prediction.symptom_entry:
        symptoms = prediction.symptom_entry.to_dict()
        story.extend(
            [
                Paragraph("Symptoms and Medical History", styles["SectionTitle"]),
                build_key_value_table(
                    [
                        (format_label(key), format_bool(value))
                        for key, value in symptoms.items()
                    ]
                ),
            ]
        )

    if prediction.lab_result:
        lab_values = prediction.lab_result.to_dict()
        story.extend(
            [
                Paragraph("Laboratory Values", styles["SectionTitle"]),
                build_key_value_table(
                    [
                        (format_label(key), str(value))
                        for key, value in lab_values.items()
                    ]
                ),
            ]
        )

    document.build(story)
    buffer.seek(0)
    return buffer
