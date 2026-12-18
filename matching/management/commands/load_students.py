import json
from datetime import timedelta
from pathlib import Path

from django.core.management.base import BaseCommand
from django.utils import timezone

from lessons.models import Points
from matching.models import Skill, Student

BASE = Path(__file__).resolve().parents[2] / "data" / "students_base.json"


class Command(BaseCommand):
    help = "Загружает 50 учеников из students_base.json (кейс) и даёт им стартовые очки для таблицы лидеров"

    def add_arguments(self, parser):
        parser.add_argument("--no-points", action="store_true", help="без демо-очков")

    def handle(self, *args, **options):
        rows = json.loads(BASE.read_text(encoding="utf-8"))
        for row in rows:
            student, created = Student.objects.update_or_create(id=row["id"], defaults={
                "name": row["name"], "grade": row["grade"], "school": row["school"],
                "format": row["format"], "available_days": row["available_days"], "rating": row["rating"],
            })
            student.skills.all().delete()
            for kind, key in [(Skill.Kind.CAN_HELP, "can_help"), (Skill.Kind.NEED_HELP, "need_help")]:
                for item in row[key]:
                    Skill.objects.create(student=student, kind=kind, subject=item["subject"], topic=item["topic"])

            if not options["no_points"] and created:
                give_demo_points(student)

        if options["verbosity"]:
            self.stdout.write(self.style.SUCCESS(f"Загрузили {len(rows)} учеников"))


def give_demo_points(student):
    # чтобы таблица лидеров не была пустой на защите: очки раскиданы по последним 40 дням,
    # тогда фильтры «месяц» и «неделя» показывают разное. число зависит от id, без рандома
    now = timezone.now()
    for i in range(student.id % 7 + 1):
        p = Points.objects.create(student=student, amount=10 + (student.id * 7 + i * 13) % 40, reason="Стартовые очки (демо)")
        Points.objects.filter(pk=p.pk).update(created=now - timedelta(days=(student.id + i * 9) % 40))
