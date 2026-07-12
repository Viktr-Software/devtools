document.addEventListener("keydown", async e => {
  switch (e.key) {
    case "Delete":
      if (selectedRelationId) {
        databaseModel.relations = databaseModel.relations.filter(x => x.id !== selectedRelationId);

        selectedRelationId = null;

        redrawRelations();

        return;
      }

      if (selectedTables.length !== 0) {
        const result = await Swal.fire({
          title: "Delete selected tables?",
          text: `You are about to delete ${selectedTables.length} table(s).`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Delete",
          cancelButtonText: "Cancel",
          confirmButtonColor: "#dc3545"
        });

        if (result.isConfirmed) {
          deleteSelectedTables();
        }

        return;
      }

      break;
  }
});