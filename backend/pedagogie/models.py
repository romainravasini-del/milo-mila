import uuid
from django.db import models


class Enseignant(models.Model):
    """Compte enseignant gérant une ou plusieurs classes."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email =models.EmailField(unique=True)
    nom=models.CharField(max_length=150)
   

    def __str__(self) -> str:
        return f"{self.nom} ({self.email})"


class Classe(models.Model):
    """Classe ou groupe d'élèves (ex: CP-A, ULIS)."""

    NIVEAU_CHOICES = [
        ("CP", "CP"),
        ("ULIS", "ULIS"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    enseignant = models.ForeignKey(Enseignant,
    on_delete=models.CASCADE,related_name="classes",)
    nom= models.CharField (max_length=100)
    niveau=models.CharField(max_length=10,choices=NIVEAU_CHOICES,default="CP")
    annee_scolaire=models.CharField(max_length=20,default="2026-2027")

    def __str__(self) -> str:
        return f"{self.nom} ({self.niveau})"


class ProfilEleve(models.Model):
    """Profil élève pseudonymisé (conforme RGPD)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    classe = models.ForeignKey(
        Classe,
        on_delete=models.CASCADE,
        related_name="eleves",
    )
    pseudonyme=models.CharField(max_length=80, unique=True)
    mode_dys=models.BooleanField(default=False)
    avatar_config=models.JSONField(default=dict, blank=True)
    cree_le=models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.pseudonyme


class Grapheme(models.Model):
    """Son / graphème du parcours CP (39 sons)."""

    PERIODE_CHOICES = [
        ("P1", "Période 1"),
        ("P2", "Période 2"),
        ("P3", "Période 3"),
        ("P4", "Période 4"),
        ("P5", "Période 5"),
    ]

    code=models.CharField(max_length=20, primary_key=True)
    ordre_progression=models.PositiveIntegerField(unique=True)
    periode=models.CharField(max_length=2, choices=PERIODE_CHOICES)
    phonetique=models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ["ordre_progression"]

    def __str__(self) -> str:
        return f"{self.code} ({self.periode})"


class Competence(models.Model):
    """Compétence officielle Cycle 2."""

    id=models.CharField(max_length=50, primary_key=True)
    domaine=models.CharField(max_length=80)
    libelle=models.CharField(max_length=255)
    graphemes_requis=models.ManyToManyField(Grapheme, blank=True)

    def __str__(self) -> str:
        return f"[{self.domaine}] {self.libelle}"


class MaitriseGrapheme(models.Model):
    """État de maîtrise d'un graphème par un élève."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profil_eleve=models.ForeignKey(ProfilEleve, on_delete=models.CASCADE, related_name="maitrises")
    grapheme=models.ForeignKey(Grapheme, on_delete=models.CASCADE)
    maitrise=models.BooleanField(default=False)
    maitrise_le=models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["profil_eleve", "grapheme"],
                name="unique_maitrise_eleve_grapheme",
            )
        ]
        
