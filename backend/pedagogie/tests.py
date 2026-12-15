import pytest
from django.db import IntegrityError

from pedagogie.models import (
    Classe,
    Enseignant,
    Grapheme,
    MaitriseGrapheme,
    ProfilEleve,
    Session,
    Tentative,
    TentativeLecture,
)


@pytest.mark.django_db
def test_creation_profil_eleve():
    """Vérifie la création en chaîne Enseignant -> Classe -> ProfilEleve."""
    enseignant = Enseignant.objects.create(email="prof@ecole.fr", nom="Mme Martin")
    classe = Classe.objects.create(enseignant=enseignant, nom="CP-A", niveau="CP")
    eleve = ProfilEleve.objects.create(classe=classe, pseudonyme="Loup42", mode_dys=True)
    assert str(eleve) == "Loup42"
    assert eleve.mode_dys is True


@pytest.mark.django_db
def test_unicite_maitrise_grapheme():
    """Vérifie qu'un élève ne peut pas avoir deux fois la maîtrise du même graphème."""
    enseignant = Enseignant.objects.create(email="prof2@ecole.fr", nom="M. Dupont")
    classe = Classe.objects.create(enseignant=enseignant, nom="CP-B")
    eleve = ProfilEleve.objects.create(classe=classe, pseudonyme="Renard7")
    grapheme = Grapheme.objects.create(code="ch", ordre_progression=15, periode="P2")

    MaitriseGrapheme.objects.create(profil_eleve=eleve, grapheme=grapheme, maitrise=True)

    with pytest.raises(IntegrityError):
       MaitriseGrapheme.objects.create(profil_eleve=eleve, grapheme=grapheme, maitrise=False)   


@pytest.mark.django_db
def test_tentative_sans_cible_interdite():
    """Vérifie le CheckConstraint : une tentative doit cibler un graphème ou une quête."""
    enseignant = Enseignant.objects.create(email="prof3@ecole.fr", nom="Mme Claire")
    classe = Classe.objects.create(enseignant=enseignant, nom="ULIS-1", niveau="ULIS")
    eleve = ProfilEleve.objects.create(classe=classe, pseudonyme="Renard9")
    session = Session.objects.create(profil_eleve=eleve)

    with pytest.raises(IntegrityError):
        Tentative.objects.create(session=session, type_tentative="lecture", reussite=True)


@pytest.mark.django_db
def test_tentative_lecture_avec_detail():
    """Vérifie la liaison OneToOne Tentative <-> TentativeLecture."""
    enseignant = Enseignant.objects.create(email="prof4@ecole.fr", nom="M. Lucas")
    classe = Classe.objects.create(enseignant=enseignant, nom="CP-C")
    eleve = ProfilEleve.objects.create(classe=classe, pseudonyme="Milo1")
    session = Session.objects.create(profil_eleve=eleve)
    grapheme = Grapheme.objects.create(code="a", ordre_progression=1, periode="P1")

    tentative = Tentative.objects.create(
        session=session,
        grapheme=grapheme,
        type_tentative="lecture",
        reussite=True,
        duree_ms=2400,
    )
    TentativeLecture.objects.create(
        tentative=tentative,
        phrase_cible="Milo a un chat.",
        transcription="Milo a un chat.",
    )
    assert tentative.detail_lecture.phrase_cible == "Milo a un chat."
