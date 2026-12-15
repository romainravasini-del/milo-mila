from django.contrib import admin

from .models import (
    Classe,
    Competence,
    Enseignant,
    EvaluationCompetence,
    ExerciceQuete,
    Grapheme,
    LeconEtudeLangue,
    MaitriseGrapheme,
    ProfilEleve,
    Session,
    Tentative,
    TentativeEcriture,
    TentativeLecture,
)


@admin.register(Enseignant)
class EnseignantAdmin(admin.ModelAdmin):
    list_display = ("nom", "email")
    search_fields = ("nom", "email")


@admin.register(Classe)
class ClasseAdmin(admin.ModelAdmin):
    list_display = ("nom", "niveau", "annee_scolaire", "enseignant")
    list_filter = ("niveau", "annee_scolaire")


@admin.register(ProfilEleve)
class ProfilEleveAdmin(admin.ModelAdmin):
    list_display = ("pseudonyme", "classe", "mode_dys", "cree_le")
    list_filter = ("mode_dys", "classe")
    search_fields = ("pseudonyme",)


@admin.register(Grapheme)
class GraphemeAdmin(admin.ModelAdmin):
    list_display = ("code", "ordre_progression", "periode", "phonetique")
    list_filter = ("periode",)


@admin.register(Tentative)
class TentativeAdmin(admin.ModelAdmin):
        list_display = ("session", "type_tentative", "grapheme", "exercice_quete", "reussite", "duree_ms", "horodatage")
        list_filter = ("type_tentative", "reussite")


admin.site.register([Competence, MaitriseGrapheme, EvaluationCompetence, Session,
LeconEtudeLangue, ExerciceQuete, TentativeLecture, TentativeEcriture])

